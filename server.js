const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Temporary memory. Database is a later step, slowly.
let price = 200;
let users = {};
let requests = [];
let withdrawals = [];

function getUser(id) {
  if (!users[id]) {
    users[id] = {
      id: id,
      balance: 0,
      totalEarned: 0,
      rejections: 0,
      refEarned: 0,
      history: []
    };
  }
  return users[id];
}

app.get("/", (req, res) => {
  res.json({ ok: true, name: "EarnRW backend", price: price });
});

app.post("/api/signup", (req, res) => {
  const { user } = req.body;
  if (!user) return res.status(400).json({ error: "User is required" });
  const u = getUser(user);
  u.history.unshift(new Date().toISOString() + " - Account created");
  res.json({ user: u, price: price });
});

app.post("/api/login", (req, res) => {
  const { user } = req.body;
  if (!user) return res.status(400).json({ error: "User is required" });
  const u = getUser(user);
  u.history.unshift(new Date().toISOString() + " - Logged in");
  res.json({ user: u, price: price });
});

app.post("/api/request-link", (req, res) => {
  const { user } = req.body;
  if (!user) return res.status(400).json({ error: "User is required" });

  const exists = requests.find(r => r.user === user && r.status !== "done");
  if (exists) return res.status(400).json({ error: "You already have an active request" });

  const u = getUser(user);
  const request = {
    id: Date.now().toString(),
    user: user,
    status: "waiting",
    link: "",
    deadline: 0,
    rejections: u.rejections,
    createdAt: Date.now()
  };

  requests.push(request);
  u.history.unshift(new Date().toISOString() +
