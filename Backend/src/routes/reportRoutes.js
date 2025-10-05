const express = require("express");
const router = express.Router();
const { requireLogin, requireAdmin } = require("../middlewares/authMiddleware");
const {
    createReport,
    getAllReports,
    acceptReport,
    declineReport
} = require("../controllers/reportController.js");

// Podnošenje prijave (kupac ili prodavac)
router.post("/", requireLogin, createReport);

// Pregled svih prijava (admin)
router.get("/", requireLogin, requireAdmin, getAllReports);

// Prihvatanje prijave (admin)
router.post("/:id/accept", requireLogin, requireAdmin, acceptReport);

// Odbijanje prijave (admin)
router.post("/:id/decline", requireLogin, requireAdmin, declineReport);

module.exports = router;