const db = require("./database"); 

db.run(`
  CREATE TABLE IF NOT EXISTS blacklist (
    token TEXT PRIMARY KEY, 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = {
  add(token) {
    db.run("INSERT OR IGNORE INTO blacklist (token) VALUES (?)", [token], (err) => {
      if (err) console.error("Erro ao inserir na blacklist:", err.message);
    });
  },

  has(token) {
    return new Promise((resolve, reject) => {
      db.get(
        "SELECT token FROM blacklist WHERE token = ?",
        [token],
        (err, row) => {
          if (err) return reject(err); 
          resolve(!!row);
        }
      );
    });
  },
};