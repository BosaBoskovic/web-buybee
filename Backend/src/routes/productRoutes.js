const express = require("express");
const router = express.Router();

const { addProduct, getAllProducts, getProduct, updateProduct, deleteProduct, buyProduct, approvePurchase, rejectPurchase, cancelPurchase } = require("../controllers/ProductController");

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

//kupovina proizvoda
router.post("/:id/buy", buyProduct);

//odobravanje kupovina
router.post("/:id/approve", approvePurchase);

//odbijanje kupovine
router.post("/:id/reject", rejectPurchase);

//otkazivanje kupovine
router.post("/:id/cancel", cancelPurchase);


module.exports = router;
