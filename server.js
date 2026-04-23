const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const dbPath = path.join(__dirname, "data/db.json");

app.use(cors());
app.use(express.json());

// Helper to read/write db.json
const readDb = () => JSON.parse(fs.readFileSync(dbPath, "utf-8"));
const writeDb = (data) =>
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

app.get("/api/fruits", (req, res) => {
  const db = readDb();
  res.json(db.fruits || []);
});

app.get("/api/fruits/:id", (req, res) => {
  const db = readDb();
  const fruit = (db.fruits || []).find((item) => item.id === req.params.id);
  if (!fruit) return res.status(404).json({ message: "Fruit not found" });
  res.json(fruit);
});

app.post("/api/fruits", (req, res) => {
  const db = readDb();
  const fruits = db.fruits || [];
  const newFruit = { id: Date.now(), ...req.body };
  fruits.push(newFruit);
  writeDb({ ...db, fruits });
  res.status(201).json(newFruit);
});

app.put("/api/fruits/:id", (req, res) => {
  console.log("Update fruit request received for ID:", req.params.id);
  const db = readDb();
  const fruits = db.fruits || [];
  const index = fruits.findIndex((item) => item.id === req.params.id);
  console.log("Fruit Index:", index);
  if (index === -1) return res.status(404).json({ message: "Fruit not found" });
  fruits[index] = { ...fruits[index], ...req.body };
  writeDb({ ...db, fruits });
  res.json(fruits[index]);
});

app.delete("/api/fruits/:id", (req, res) => {
  const db = readDb();
  const fruits = db.fruits || [];
  const updated = fruits.filter((item) => item.id !== req.params.id);
  writeDb({ ...db, fruits: updated });
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

app.get("/api/users", (req, res) => {
  const db = readDb();
  res.json(db.users || []);
});

app.post("/api/users", (req, res) => {
  const db = readDb();
  const users = db.users || [];
  const { fullName, email, username, password, role = "user" } = req.body;

  if (!fullName || !email || !username || !password) {
    return res
      .status(400)
      .json({ message: "Missing required registration fields" });
  }

  const exists = users.some(
    (user) => user.email === email || user.username === username,
  );
  if (exists) {
    return res
      .status(409)
      .json({ message: "Email or username already exists" });
  }

  const newUser = {
    id: `u${Date.now()}`,
    fullName,
    email,
    username,
    password,
    role,
    phone: req.body.phone || "",
    gender: req.body.gender || "",
    address: req.body.address || "",
    state: req.body.state || "",
    dob: req.body.dob || "",
  };

  users.push(newUser);
  writeDb({ ...db, users });
  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json(userWithoutPassword);
});

app.post("/api/auth/login", (req, res) => {
  const db = readDb();
  const users = db.users || [];
  const { email, password } = req.body;
  console.log("Login attempt:", email);
  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});
