const express = require("express");
const { body, param, query } = require("express-validator");
const { authenticate, authorize } = require("../auth");
const { validate } = require("../middleware/validate");
const { listRecords, getRecordById, createRecord, updateRecord, deleteRecord } = require("../recordService");

const router = express.Router();

router.use(authenticate);

router.get(
  "/",
  [
    query("type").optional().isIn(["income", "expense"]),
    query("category").optional().trim(),
    query("date_from").optional().isISO8601().withMessage("date_from must be ISO 8601"),
    query("date_to").optional().isISO8601().withMessage("date_to must be ISO 8601"),
    query("page").optional().isInt({ gt: 0 }).toInt(),
    query("limit").optional().isInt({ gt: 0 }).toInt(),
  ],
  validate,
  (req, res, next) => {
    try {
      res.json(listRecords(req.query));
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  "/:id",
  [param("id").isInt({ gt: 0 }).withMessage("Record ID must be a positive integer")],
  validate,
  (req, res, next) => {
    try {
      res.json(getRecordById(req.params.id));
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/",
  authorize("analyst", "admin"),
  [
    body("amount").isFloat({ gt: 0 }).withMessage("Amount must be greater than 0"),
    body("type").isIn(["income", "expense"]).withMessage("Type must be income or expense"),
    body("category").trim().notEmpty().withMessage("Category is required"),
    body("date").isISO8601().withMessage("Date must be ISO 8601"),
    body("notes").optional().trim(),
  ],
  validate,
  (req, res, next) => {
    try {
      const record = createRecord(
        {
          amount: Number(req.body.amount),
          type: req.body.type,
          category: req.body.category,
          date: req.body.date,
          notes: req.body.notes,
        },
        req.user.id
      );
      res.status(201).json(record);
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/:id",
  authorize("admin"),
  [
    param("id").isInt({ gt: 0 }).withMessage("Record ID must be a positive integer"),
    body("amount").optional().isFloat({ gt: 0 }).withMessage("Amount must be greater than 0"),
    body("type").optional().isIn(["income", "expense"]).withMessage("Type must be income or expense"),
    body("category").optional().trim().notEmpty().withMessage("Category cannot be empty"),
    body("date").optional().isISO8601().withMessage("Date must be ISO 8601"),
    body("notes").optional().trim(),
  ],
  validate,
  (req, res, next) => {
    try {
      res.json(updateRecord(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  "/:id",
  authorize("admin"),
  [param("id").isInt({ gt: 0 }).withMessage("Record ID must be a positive integer")],
  validate,
  (req, res, next) => {
    try {
      deleteRecord(req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
