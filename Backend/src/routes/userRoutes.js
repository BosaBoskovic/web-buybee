const express = require("express");
const router = express.Router();

const {
    register,
    login,
    getUserProfile,
} = require("../controllers/UserController");

// registracija
router.post("/register", register);

// prijava
router.post("/login", login);

// pregled profila drugih korisnika
router.get("/:id", getUserProfile);

module.exports = router;
