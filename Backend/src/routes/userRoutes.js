const express = require("express");
const router = express.Router();

const { register, login, updateProfile, getUserProfile } = require("../controllers/userController");

const { requireLogin } = require("../middlewares/authMiddleware");

// registracija
router.post("/register", register);

// prijava
router.post("/login", login);

// ažuriranje profila samo ako je ulogovan
router.put("/:id", requireLogin, updateProfile);

// pregled profila drugih korisnika
router.get("/:id", getUserProfile);

module.exports = router;
