const express = require("express");
const router = express.Router();

const { addProduct } = require("../controllers/ProductController");

//dodavanje novog proizvoda
router.post("/", addProduct);

module.exports = router;
