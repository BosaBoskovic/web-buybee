const express = require("express");
const router = express.Router();

const { getAllCategories, getProductsByCategory } = require("../controllers/categoryController");

// GET /categories – prikaz svih kategorija
router.get("/", getAllCategories);

// GET /categories/:id/products – prikaz proizvoda iz određene kategorije
router.get("/:id/products", getProductsByCategory);

module.exports = router;
