const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authenticate } = require("../auth");
const { findUserByEmail, createUser } = require("../userService");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "default_secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "24h";

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  validate,
  (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      const user = createUser({ name, email, password, role: "viewer", status: "active" });
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = findUserByEmail(email);
      if (!user) return res.status(401).json({ error: "Invalid credentials" });
      if (user.status !== "active") return res.status(403).json({ error: "Account is inactive" });

      const isValid = bcrypt.compareSync(password, user.password);
      if (!isValid) return res.status(401).json({ error: "Invalid credentials" });

      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/me", authenticate, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      status: req.user.status,
    },
  });
});

module.exports = router;
