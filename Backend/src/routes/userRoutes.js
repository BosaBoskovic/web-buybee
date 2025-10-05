const express = require("express");
const router = express.Router();

const {
    register,
    login,
    updateProfile,
    getUserProfile,
} = require("../controllers/userController");

const { requireLogin } = require("../middlewares/authMiddleware");
const { rateSeller, getSellerReviews, getReviewsOverview } = require("../controllers/reviewController");
const {getMyReviews, rateBuyer} = require("../controllers/userController");

// registracija
router.post("/register", register);

// prijava
router.post("/login", login);

// ažuriranje profila samo ako je ulogovan
router.put("/:id", requireLogin, updateProfile);

//Pregled recenzija koje je kupac dao
router.get("/:id/reviews-overview", getReviewsOverview);

// pregled profila drugih korisnika
router.get("/:id", requireLogin, getUserProfile);

// Oceni prodavca
router.post("/:sellerId/rate", rateSeller);

// Dohvati sve ocene prodavca (prosečna ocena)
router.get("/:sellerId/reviews", getSellerReviews);

// Pregled recenzija koje je kupac dao
router.get("/:userId/reviews", getMyReviews);

// Oceni kupca
router.post('/:buyerId/rate-buyer', rateBuyer);




module.exports = router;
