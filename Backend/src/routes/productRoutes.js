const express = require("express");
const router = express.Router();

const { addProduct, getAllProducts, getProduct, updateProduct, deleteProduct } = require("../controllers/ProductController");

//dodavanje novog proizvoda
router.post("/", addProduct);

//prikaz svih proizvoda
router.get("/",getAllProducts);

//prikaz jednog proizvoda
router.get("/:id",getProduct);

//izmena proizvoda
router.put("/:id",updateProduct);

//brisanje proizvoda
router.delete("/:id",deleteProduct);

module.exports = router;
