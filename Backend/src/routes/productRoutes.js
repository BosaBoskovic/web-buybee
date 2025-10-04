const express = require("express");
const router = express.Router();

const { requireLogin } = require("../middlewares/authMiddleware");
const {
    addProduct,
    getAllProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    buyProduct,
    approvePurchase,
    rejectPurchase,
    cancelPurchase,
    endAuction,
    searchProducts,
    getPurchasesByUser,
    getSoldProductsBySeller
} = require("../controllers/ProductController");

//dodavanje novog proizvoda
router.post("/", requireLogin, addProduct);

//prikaz svih proizvoda
router.get("/", getAllProducts);

//filtriranje proizvoda
router.get("/search", searchProducts);

//prikaz jednog proizvoda
router.get("/:id", getProduct);

//izmena proizvoda
router.put("/:id", requireLogin, updateProduct);

//brisanje proizvoda
router.delete("/:id", requireLogin, deleteProduct);

//kraj aukcije
router.post("/:id/end-auction", requireLogin, endAuction);

//kupovina proizvoda
router.post("/:id/buy", buyProduct);

//odobravanje kupovina
router.post("/:id/approve", approvePurchase);

//odbijanje kupovine
router.post("/:id/reject", rejectPurchase);

//otkazivanje kupovine
router.post("/:id/cancel", cancelPurchase);

//kupljeni proizvodi kupca
router.get("/purchases/:userId", getPurchasesByUser);

//prodati proizvodi prodavca
router.get("/sales/:sellerId", getSoldProductsBySeller);

module.exports = router;
