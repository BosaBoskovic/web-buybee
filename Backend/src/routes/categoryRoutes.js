const express = require("express");
const router = express.Router();

const { getAllCategories, getProductsByCategory, searchCategories } = require("../controllers/categoryController");

// GET /categories – prikaz svih kategorija
router.get("/", getAllCategories);

// GET /categories/:id/products – prikaz proizvoda iz određene kategorije
router.get("/:id/products", getProductsByCategory);

//Pretgraga kategorija
router.get("/search", searchCategories);


module.exports = router;
