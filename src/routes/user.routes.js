const express = require("express");

const AuthMiddleware = require("../middlewares/AuthMiddleware");
const RoleMiddleware = require("../middlewares/RoleMiddleware");

const router = express.Router();

router.get("/profile", AuthMiddleware, (req, res) => {
  res.json({
    msg: "Acesso autorizado!",
    user: req.user,
  });
});

router.get("/admin", AuthMiddleware, RoleMiddleware("admin"), (req, res) => {
  res.json({
    msg: "Bem-vindo(a) admin!",
    user: req.user,
  });
});

module.exports = router;
