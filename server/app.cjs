const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());

app.use(express.json());

const port = 3000;

const transactions = [];

app.get("/transactions", (_, res) => {
  res.send(transactions);
});

app.post("/transactions", (req, res) => {
  const { amount, description, id } = req.body || {};
  if (typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }
  if (typeof description !== "string" || description.trim().length < 3) {
    return res.status(400).json({ message: "Invalid description" });
  }
  const tx = { id: id ?? Date.now(), amount, description: description.trim() };
  transactions.push(tx);
  res.status(201).json(tx);
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

module.exports = { app, transactions };
