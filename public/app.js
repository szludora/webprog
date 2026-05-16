let token = localStorage.getItem("token") || null;
let currentUsername = localStorage.getItem("username") || null;
let activePostId = null;

document.addEventListener("DOMContentLoaded", () => {
  updateAuthUI();
  loadPosts();
  setupEventListeners();
});

function setupEventListeners() {
  document.getElementById("login-btn").addEventListener("click", login);
  document.getElementById("register-btn").addEventListener("click", register);
  document.getElementById("logout-btn").addEventListener("click", logout);
  document
    .getElementById("submit-post-btn")
    .addEventListener("click", createPost);
  document
    .getElementById("submit-comment-btn")
    .addEventListener("click", createComment);
  document.getElementById("back-btn").addEventListener("click", () => {
    document.getElementById("post-detail-section").classList.add("hidden");
    document.getElementById("blog-posts").classList.remove("hidden");
    if (token)
      document.getElementById("new-post-section").classList.remove("hidden");
  });
}

function updateAuthUI() {
  const form = document.getElementById("login-form-inline");
  const logoutBtn = document.getElementById("logout-btn");
  const userDisplay = document.getElementById("user-display");
  const newPostSection = document.getElementById("new-post-section");

  if (token) {
    form.classList.add("hidden");
    logoutBtn.classList.remove("hidden");
    userDisplay.innerText = `Belépve: ${currentUsername} `;
    if (
      document
        .getElementById("post-detail-section")
        .classList.contains("hidden")
    ) {
      newPostSection.classList.remove("hidden");
    }
  } else {
    form.classList.remove("hidden");
    logoutBtn.classList.add("hidden");
    userDisplay.innerText = "";
    newPostSection.classList.add("hidden");
  }
}

async function register() {
  const username = document.getElementById("auth-username").value;
  const password = document.getElementById("auth-password").value;
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  alert(data.message || data.error);
}

async function login() {
  const username = document.getElementById("auth-username").value;
  const password = document.getElementById("auth-password").value;
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (res.ok) {
    token = data.token;
    currentUsername = data.username;
    localStorage.setItem("token", token);
    localStorage.setItem("username", currentUsername);
    updateAuthUI();
  } else {
    alert(data.error);
  }
}

function logout() {
  token = null;
  currentUsername = null;
  localStorage.removeItem("token");
  localStorage.removeItem("username");
  updateAuthUI();
}

async function loadPosts() {
  const res = await fetch("/api/posts");
  const posts = await res.json();
  const container = document.getElementById("posts-container");
  container.innerHTML = "";

  posts.forEach((post) => {
    const div = document.createElement("div");
    div.className = "post-card";
    div.innerHTML = `<h3>${escapeHtml(post.title)}</h3><p>Szerző: ${post.User ? post.User.username : "Anonim"}</p>`;
    div.onclick = () => showPostDetail(post.id);
    container.appendChild(div);
  });
}

async function showPostDetail(id) {
  activePostId = id;
  const res = await fetch(`/api/posts/${id}`);
  if (!res.ok) return alert("Hiba a bejegyzés betöltésekor");
  const data = await res.json();

  document.getElementById("blog-posts").classList.add("hidden");
  document.getElementById("new-post-section").classList.add("hidden");
  const detailSec = document.getElementById("post-detail-section");
  detailSec.classList.remove("hidden");

  document.getElementById("detailed-post").innerHTML = `
        <h2>${escapeHtml(data.post.title)}</h2>
        <p><em>Szerző: ${data.post.User ? data.post.User.username : "Anonim"}</em></p>
        <p style="margin-top:1rem;">${escapeHtml(data.post.content)}</p>
    `;

  const commentsContainer = document.getElementById("comments-container");
  commentsContainer.innerHTML = "";
  data.comments.forEach((c) => {
    const cDiv = document.createElement("div");
    cDiv.className = "comment-item";
    cDiv.innerText = c.content;
    commentsContainer.appendChild(cDiv);
  });
}

async function createPost() {
  const title = document.getElementById("post-title").value;
  const content = document.getElementById("post-content").value;
  const res = await fetch("/api/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ title, content }),
  });
  if (res.ok) {
    document.getElementById("post-title").value = "";
    document.getElementById("post-content").value = "";
    loadPosts();
  } else {
    const data = await res.json();
    alert(data.error);
  }
}

async function createComment() {
  const content = document.getElementById("comment-text").value;
  const res = await fetch(`/api/posts/${activePostId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (res.ok) {
    document.getElementById("comment-text").value = "";
    showPostDetail(activePostId);
  } else {
    const data = await res.json();
    alert(data.error);
  }
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
