const express = require("express");
const router = express.Router();

const {
    register,
    login,
    updateProfile,
    getUserProfile,
    getMyReviews,
    rateBuyer,
    getAllUsers,
    toggleBlockUser
} = require("../controllers/userController");

const { requireLogin, requireAdmin } = require("../middlewares/authMiddleware");
const { 
    rateSeller, 
    getSellerReviews,
    getAllReviews,
    updateReview,
    deleteReview,
    getReviewsOverview
} = require("../controllers/reviewController");

// registracija
router.post("/register", register);

// prijava
router.post("/login", login);

// Pregled svih korisnika (admin)
router.get("/all", requireLogin, requireAdmin, getAllUsers);

// ažuriranje profila samo ako je ulogovan
router.put("/:id", requireLogin, updateProfile);

//Pregled recenzija koje je kupac dao
router.get("/:id/reviews-overview", getReviewsOverview);

// pregled profila drugih korisnika
router.get("/:id", requireLogin, getUserProfile);

// Oceni prodavca
router.post("/:sellerId/rate", requireLogin, rateSeller);

// Dohvati sve ocene prodavca (prosečna ocena)
router.get("/:sellerId/reviews", getSellerReviews);

// Pregled recenzija koje je kupac dao
router.get("/:userId/my-reviews", requireLogin, getMyReviews);

// Oceni kupca
router.post('/:buyerId/rate-buyer', requireLogin, rateBuyer);

// === ADMIN RUTE ZA RECENZIJE ===
// Dohvati SVE recenzije (za admina)
router.get("/admin/all-reviews", requireLogin, requireAdmin, getAllReviews);

// Izmeni recenziju (za admina)
router.put("/admin/:userId/reviews/:reviewId", requireLogin, requireAdmin, updateReview);

// LOGIČKO brisanje recenzije (za admina)
router.delete("/admin/:userId/reviews/:reviewId", requireLogin, requireAdmin, deleteReview);

// Blokiraj/odblokiraj korisnika (admin)
router.patch("/:id/block", requireLogin, requireAdmin, toggleBlockUser);

module.exports = router;

