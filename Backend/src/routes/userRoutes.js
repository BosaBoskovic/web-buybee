const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/UserController");

// registracija
router.post("/register", register);

// prijava
router.post("/login", login);

module.exports = router;
