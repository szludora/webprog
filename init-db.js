const { Sequelize, DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
  logging: false,
});

const User = sequelize.define("User", {
  username: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
});

const Post = sequelize.define("Post", {
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
});

const Comment = sequelize.define("Comment", {
  content: { type: DataTypes.TEXT, allowNull: false },
});

User.hasMany(Post);
Post.belongsTo(User);
Post.hasMany(Comment, { onDelete: "CASCADE" });
Comment.belongsTo(Post);

async function init() {
  await sequelize.sync({ force: true });
  console.log("Adatbázis táblák sikeresen létrehozva.");

  const hashedPassword = await bcrypt.hash("teszt123", 10);
  const user = await User.create({
    username: "AdminUser",
    password: hashedPassword,
  });

  const post = await Post.create({
    title: "Első Blogbejegyzés",
    content: "Üdvözlünk az új, Sequelize és JWT alapú blog platformon!",
    UserId: user.id,
  });

  await Comment.create({
    content: "Nagyszerű kezdeményezés, gratulálok!",
    PostId: post.id,
  });

  console.log("Tesztadatok sikeresen feltöltve.");
  process.exit(0);
}

if (require.main === module) {
  init();
}

module.exports = { sequelize, User, Post, Comment };
