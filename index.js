const express = require("express");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
require("dotenv").config();
const bcrypt = require("bcrypt");
const blacklist = require("./src/blacklist");

const ValidateMiddleware = require("./src/middlewares/ValidateMiddleware");
const AuthMiddleware = require("./src/middlewares/AuthMiddleware");
const RoleMiddleware = require("./src/middlewares/RoleMiddleware");

const app = express();
app.use(express.json());

const PORT = 3000;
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

app.post("/logout", AuthMiddleware, (req, res) => {
  const token = req.headers.authorization.split(" ")[1];

  blacklist.add(token);

  res.json({ msg: "Logout realizado com sucesso!" });
});

app.post("/login", ValidateMiddleware(schemaLogin), (req, res) => {
  const { username, password } = req.body;

  const user = USERS.find((u) => u.username === username);

  if (!user) {
    return res.status(401).json({ msg: "Usuario não encontrado." });
  }

  const isValidPassword = bcrypt.compareSync(password, user.password);

  if (!isValidPassword) {
    return res.status(401).json({ msg: "Credenciais inválidas" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  res.json({ token });
});

app.get("/profile", AuthMiddleware, (req, res) => {
  res.json({
    msg: "Acesso autorizado!",
    user: req.user,
  });
});

app.get("/admin", AuthMiddleware, RoleMiddleware("admin"), (req, res) => {
  res.json({
    msg: "Bem-vindo(a) admin!",
    user: req.user,
  });
});

app.listen(PORT, () => console.log("Servidor rodando."));
