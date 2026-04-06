const jwt = require("jsonwebtoken");
const { get } = require("./models/db");

const JWT_SECRET = process.env.JWT_SECRET || "default_secret";

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid Authorization header" });
  }

  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    console.log("Token payload:", payload); // Debug
    // Fetch fresh user to check status
    const user = get("SELECT * FROM users WHERE id = ?", [payload.id]);
    console.log("User from DB:", user); // Debug
    if (!user) return res.status(401).json({ error: "User not found" });
    if (user.status === "inactive") return res.status(403).json({ error: "Account is inactive" });

    req.user = user;
    next();
  } catch (err) {
    console.log("JWT verify error:", err.message); // Debug
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// Role-based authorization factory
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${roles.join(" or ")}`,
      });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
