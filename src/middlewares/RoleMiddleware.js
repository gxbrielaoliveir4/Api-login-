const RoleMiddleware = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({ msg: "Acesso negado" });
  }
  next();
};

module.exports = RoleMiddleware;