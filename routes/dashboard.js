const express = require("express");
const { authenticate } = require("../auth");
const {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentActivity,
} = require("../dashboardService");

const router = express.Router();
router.use(authenticate);

router.get("/", (req, res, next) => {
  try {
    res.json({
      summary: getSummary(),
      categories: getCategoryBreakdown(),
      monthly: getMonthlyTrends(),
      weekly: getWeeklyTrends(),
      recent: getRecentActivity(10),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/summary", (req, res, next) => {
  try {
    res.json(getSummary());
  } catch (err) {
    next(err);
  }
});

router.get("/categories", (req, res, next) => {
  try {
    res.json(getCategoryBreakdown());
  } catch (err) {
    next(err);
  }
});

router.get("/trends/monthly", (req, res, next) => {
  try {
    res.json(getMonthlyTrends());
  } catch (err) {
    next(err);
  }
});

router.get("/trends/weekly", (req, res, next) => {
  try {
    res.json(getWeeklyTrends());
  } catch (err) {
    next(err);
  }
});

router.get("/recent", (req, res, next) => {
  try {
    res.json(getRecentActivity(10));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
