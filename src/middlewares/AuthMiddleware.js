const jwt = require("jsonwebtoken");
const blacklist = require("../blacklist");

//
const AuthMiddleware = async (req, res, next) => {
  const headerAuth = req.headers.authorization;

  if (!headerAuth) {
    return res.status(401).json({ msg: "Token não enviado." });
  }

  const token = headerAuth.split(" ")[1];

  try {
    const isRevoked = await blacklist.has(token);
    if (isRevoked) {
      return res.status(401).json({ msg: "Token inválido (logout)." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ msg: "Token inválido ou expirado" });
  }
};

module.exports = AuthMiddleware;
