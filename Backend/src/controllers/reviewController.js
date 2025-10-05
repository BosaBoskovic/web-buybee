const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");
const { getNextId } = require("../utils/idHelper");

const usersFilePath = path.join(__dirname, "../../data/users.json");
const productsFilePath = path.join(__dirname, "../../data/products.json");

// Oceni prodavca
exports.rateSeller = (req, res) => {
    const { sellerId } = req.params;
    const { grade, comment, customerId, productId } = req.body; // grade = 1-5
    const users = readJSON(usersFilePath);
    const products = readJSON(productsFilePath);

    const seller = users.find(u => u.id === parseInt(sellerId));
    const customer = users.find(u => u.id === parseInt(customerId));
    const product = products.find(p => p.id === parseInt(productId));

    if (!seller) return res.status(404).json({ message: "Prodavac nije pronađen." });
    if (!customer) return res.status(404).json({ message: "Kupac nije pronađen." });
    if (!product) return res.status(404).json({ message: "Proizvod nije pronađen." });
 // Proveri da li je kupac kupio baš taj proizvod i da je status 'Sold'
 if (product.seller.id !== seller.id || product.buyerId !== customer.id || product.status !== "Sold") {
    return res.status(403).json({ message: "Samo kupac koji je kupio proizvod može ocenjivati." });
}

// Proveri da li je već ocenio ovaj proizvod
const alreadyRated = seller.reviews.some(r => r.user.id === customer.id && r.productId === product.id);
if (alreadyRated) {
    return res.status(403).json({ message: "Već ste ocenili ovaj proizvod." });
}

// Kreiraj novu ocenu
const newRating = {
    id: getNextId(seller.reviews),
    grade: Number(grade),
    comment: comment,
    date: new Date().toLocaleDateString("sr-RS"),
    productId: product.id, // ovde ide pravi ID proizvoda
    user: {
        id: customer.id,
        username: customer.username
    }
};

seller.reviews.push(newRating);

// Izračunaj prosečnu ocenu
const total = seller.reviews.reduce((acc, r) => acc + r.grade, 0);
seller.averageGrade = parseFloat((total / seller.reviews.length).toFixed(2));

writeJSON(usersFilePath, users);

res.status(201).json({ message: "Prodavac ocenjen.", rating: newRating, averageGrade: seller.averageGrade });
};

// Dohvati sve ocene prodavca
exports.getSellerReviews = (req, res) => {
    const { sellerId } = req.params;
    const users = readJSON(usersFilePath);
    const seller = users.find(u => u.id === parseInt(sellerId));

    if (!seller) return res.status(404).json({ message: "Prodavac nije pronađen." });

    res.status(200).json({
        reviews: seller.reviews,
        averageGrade: seller.averageGrade || 0
    });
};

// Dohvati SVE recenzije (za admina) - samo aktivne
exports.getAllReviews = (req, res) => {
    const users = readJSON(usersFilePath);
    
    const allReviews = [];
    
    users.forEach(user => {
        if (user.reviews && user.reviews.length > 0) {
            user.reviews.forEach(review => {
                // Prikazuj samo recenzije koje nisu obrisane
                if (!review.deleted) {
                    allReviews.push({
                        ...review,
                        reviewedUser: {
                            id: user.id,
                            username: user.username,
                            name: user.name,
                            surname: user.surname,
                            role: user.role
                        }
                    });
                }
            });
        }
    });

    res.status(200).json({ reviews: allReviews });
};

// Izmeni recenziju (za admina)
exports.updateReview = (req, res) => {
    const { userId, reviewId } = req.params;
    const { grade, comment } = req.body;
    const users = readJSON(usersFilePath);

    const user = users.find(u => u.id === parseInt(userId));
    if (!user) return res.status(404).json({ message: "Korisnik nije pronađen." });

    const review = user.reviews.find(r => r.id === parseInt(reviewId));
    if (!review) return res.status(404).json({ message: "Recenzija nije pronađena." });
    
    // Proveri da li je recenzija obrisana
    if (review.deleted) {
        return res.status(400).json({ message: "Ne možete izmeniti obrisanu recenziju." });
    }

    // Izmeni recenziju
    if (grade) review.grade = Number(grade);
    if (comment) review.comment = comment;

    // Preračunaj prosečnu ocenu (samo aktivne recenzije)
    const activeReviews = user.reviews.filter(r => !r.deleted);
    if (activeReviews.length > 0) {
        const total = activeReviews.reduce((acc, r) => acc + r.grade, 0);
        user.averageGrade = parseFloat((total / activeReviews.length).toFixed(2));
    } else {
        user.averageGrade = 0;
    }

    writeJSON(usersFilePath, users);

    res.status(200).json({ message: "Recenzija izmenjena.", review, averageGrade: user.averageGrade });
};

// LOGIČKO brisanje recenzije (za admina)
exports.deleteReview = (req, res) => {
    const { userId, reviewId } = req.params;
    const users = readJSON(usersFilePath);

    const user = users.find(u => u.id === parseInt(userId));
    if (!user) return res.status(404).json({ message: "Korisnik nije pronađen." });

    const review = user.reviews.find(r => r.id === parseInt(reviewId));
    if (!review) return res.status(404).json({ message: "Recenzija nije pronađena." });

    // Proveri da li je već obrisana
    if (review.deleted) {
        return res.status(400).json({ message: "Recenzija je već obrisana." });
    }

    // LOGIČKO brisanje - samo označi kao obrisanu
    review.deleted = true;
    review.deletedAt = new Date().toISOString();

    // Preračunaj prosečnu ocenu (samo aktivne recenzije)
    const activeReviews = user.reviews.filter(r => !r.deleted);
    if (activeReviews.length > 0) {
        const total = activeReviews.reduce((acc, r) => acc + r.grade, 0);
        user.averageGrade = parseFloat((total / activeReviews.length).toFixed(2));
    } else {
        user.averageGrade = 0;
    }

    writeJSON(usersFilePath, users);

    res.status(200).json({ message: "Recenzija logički obrisana.", averageGrade: user.averageGrade });
};