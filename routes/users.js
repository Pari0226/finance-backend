const express = require("express");
const { body, param } = require("express-validator");
const { authenticate, authorize } = require("../auth");
const { validate } = require("../middleware/validate");
const { listUsers, getUserById, createUser, updateUser, deleteUser } = require("../userService");

const router = express.Router();

router.use(authenticate, authorize("admin"));

router.get("/", (req, res, next) => {
  try {
    res.json(listUsers());
  } catch (err) {
    next(err);
  }
});

router.get(
  "/:id",
  [param("id").isInt({ gt: 0 }).withMessage("User ID must be a positive integer")],
  validate,
  (req, res, next) => {
    try {
      res.json(getUserById(req.params.id));
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("role").isIn(["viewer", "analyst", "admin"]).withMessage("Role must be viewer, analyst, or admin"),
    body("status").optional().isIn(["active", "inactive"]),
  ],
  validate,
  (req, res, next) => {
    try {
      const user = createUser(req.body);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/:id",
  [
    param("id").isInt({ gt: 0 }).withMessage("User ID must be a positive integer"),
    body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
    body("email").optional().isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").optional().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("role").optional().isIn(["viewer", "analyst", "admin"]),
    body("status").optional().isIn(["active", "inactive"]),
  ],
  validate,
  (req, res, next) => {
    try {
      res.json(updateUser(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  "/:id",
  [param("id").isInt({ gt: 0 }).withMessage("User ID must be a positive integer")],
  validate,
  (req, res, next) => {
    try {
      deleteUser(req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
