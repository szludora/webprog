const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { sequelize, User, Post, Comment } = require("./init-db");

const app = express();
const JWT_SECRET = "szupertitkos_kulcs_123";

app.use(express.json());
app.use(express.static("public"));

// --- MIDDLEWARE: JWT Hitelesítés ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token)
    return res
      .status(401)
      .json({ error: "Hozzáférés megtagadva. Token hiányzik." });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Érvénytelen token." });
    req.user = user;
    next();
  });
};

// --- API VÉGPONTOK ---

// 1. Regisztráció
app.post("/api/auth/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password || username.trim() === "" || password.length < 4) {
    return res
      .status(400)
      .json({
        error: "Érvénytelen felhasználónév vagy jelszó (min. 4 karakter).",
      });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashedPassword });
    res
      .status(201)
      .json({
        message: "Felhasználó sikeresen regisztrálva!",
        userId: user.id,
      });
  } catch (err) {
    res.status(400).json({ error: "A felhasználónév már foglalt." });
  }
});

// 2. Bejelentkezés
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ where: { username } });
  if (!user)
    return res.status(400).json({ error: "Hibás felhasználónév vagy jelszó." });

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword)
    return res.status(400).json({ error: "Hibás felhasználónév vagy jelszó." });

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: "1h",
  });
  res.json({ token, username: user.username });
});

// 3. Bejegyzések listázása
app.get("/api/posts", async (req, res) => {
  const posts = await Post.findAll({ include: [User] });
  res.json(posts);
});

// 4. Egy bejegyzés és kommentjeinek lekérése
app.get("/api/posts/:id", async (req, res) => {
  const post = await Post.findByPk(req.params.id, { include: [User] });
  if (!post)
    return res.status(404).json({ error: "A bejegyzés nem található." });

  const comments = await Comment.findAll({ where: { PostId: post.id } });
  res.json({ post, comments });
});

// 5. Új bejegyzés létrehozása (Védett)
app.post("/api/posts", authenticateToken, async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content || title.trim() === "" || content.trim() === "") {
    return res
      .status(400)
      .json({ error: "A cím és a tartalom kitöltése kötelező." });
  }
  const newPost = await Post.create({ title, content, UserId: req.user.id });
  res.status(201).json(newPost);
});

// 6. Új komment hozzáadása
app.post("/api/posts/:id/comments", async (req, res) => {
  const { content } = req.body;
  if (!content || content.trim() === "") {
    return res.status(400).json({ error: "A komment szövege nem lehet üres." });
  }
  const post = await Post.findByPk(req.params.id);
  if (!post) return res.status(404).json({ error: "A bejegyzés nem létezik." });

  const comment = await Comment.create({ content, PostId: post.id });
  res.status(201).json(comment);
});

if (require.main === module) {
  app.listen(3000, () =>
    console.log("A szerver fut a http://localhost:3000 címen."),
  );
}

module.exports = app;
