const express = require("express");
const router = express.Router();
const { requireLogin, requireAdmin } = require("../middlewares/authMiddleware");
const { 
    getSuspiciousUsers, 
    blockSuspiciousUser 
} = require("../controllers/suspiciousUserController");

// prikaz svih sumnjivih korisnika (samo admin)
router.get("/", requireLogin, requireAdmin, getSuspiciousUsers);

// blokiranje korisnika (samo admin)
router.post("/:userId/block", requireLogin, requireAdmin, blockSuspiciousUser);

module.exports = router;