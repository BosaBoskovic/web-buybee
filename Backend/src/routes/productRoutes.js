const express = require("express");
const router = express.Router();

const {
    addProduct,
    getAllProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    endAuction,
} = require("../controllers/ProductController");
const { requireLogin } = require("../middlewares/authMiddleware");

//dodavanje novog proizvoda
router.post("/", requireLogin, addProduct);

//prikaz svih proizvoda
router.get("/", getAllProducts);

//prikaz jednog proizvoda
router.get("/:id", getProduct);

//izmena proizvoda
router.put("/:id", updateProduct);

//brisanje proizvoda
router.delete("/:id", deleteProduct);

//kraj aukcije
router.post("/:id/end-auction", requireLogin, endAuction);

module.exports = router;
