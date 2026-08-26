const isAdmin = (req, res, next) => {
  if (req.user && req.user.isAdmin === true) {
    next(); // ✅ is admin — proceed
  } else {
    return res.status(403).json({ error: "Admin access required" });
  }
};

module.exports = isAdmin;