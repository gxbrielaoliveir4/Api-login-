const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { z } = require("zod");
const blacklist = require("../blacklist");

const ValidateMiddleware = require("../middlewares/ValidateMiddleware");
const AuthMiddleware = require("../middlewares/AuthMiddleware");

const router = express.Router();

const USERS = [
  {
    id: 1,
    username: "Gab",
    password: bcrypt.hashSync("7777", 10),
    role: "admin",
  },
  {
    id: 2,
    username: "Zé",
    password: bcrypt.hashSync("1234", 10),
    role: "user",
  },
];

const schemaLogin = z.object({
  username: z.string(),
  password: z.string(),
});

router.post("/logout", AuthMiddleware, (req, res) => {
  const token = req.headers.authorization.split(" ")[1];

  blacklist.add(token);

  res.json({ msg: "Logout realizado com sucesso!" });
});

router.post("/login", ValidateMiddleware(schemaLogin), (req, res) => {
  const { username, password } = req.body;

  const user = USERS.find((u) => u.username === username);

  if (!user) {
    return res.status(401).json({ msg: "Usuário ou senha inválidos" });
  }

  const isValidPassword = bcrypt.compareSync(password, user.password);

  if (!isValidPassword) {
    return res.status(401).json({ msg: "Usuário ou senha inválidos" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  res.json({ token });
});

module.exports = router;
