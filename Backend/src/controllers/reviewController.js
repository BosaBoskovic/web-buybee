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

exports.getReviewsOverview = (req, res) => {
    const userId = parseInt(req.params.id);
    const users = readJSON(usersFilePath);

    const currentUser = users.find(u => u.id === userId);
    if (!currentUser) {
        return res.status(404).json({ message: "Korisnik nije pronađen." });
    }

    const receivedReviews = [];
    const reviewedProductIds = new Set();
    
    if (currentUser.role === "Kupac") {
        // LOGIKA ZA KUPCA
        // 1️⃣ Prvo pronadji koje je proizvode kupac ocenio
        users.forEach(seller => {
            if (seller.role === "Prodavac" && seller.reviews) {
                seller.reviews.forEach(r => {
                    if (r.user.id === currentUser.id) {
                        reviewedProductIds.add(r.productId);
                    }
                });
            }
        });

        // 2️⃣ Pronadji recenzije koje je kupac dobio za te proizvode
        if (currentUser.reviews) {
            currentUser.reviews.forEach(r => {
                if (!r.targetUserId || r.targetUserId !== currentUser.id) {
                    return;
                }
                
                if (reviewedProductIds.has(r.productId)) {
                    receivedReviews.push({
                        reviewId: r.id,
                        sellerId: r.user.id,
                        sellerName: r.user.username,
                        reviewerId: r.user.id,
                        reviewerName: r.user.username,
                        grade: r.grade,
                        comment: r.comment,
                        date: r.date,
                        productId: r.productId,
                        source: "Prodavac ➜ Ja",
                        type: "received"
                    });
                }
            });
        }
    } else if (currentUser.role === "Prodavac") {
        // LOGIKA ZA PRODAVCA
        // 1️⃣ Prvo pronadji koje je proizvode (kupce) prodavac ocenio
        users.forEach(buyer => {
            if (buyer.role === "Kupac" && buyer.reviews) {
                buyer.reviews.forEach(r => {
                    if (r.user.id === currentUser.id && r.targetUserId === buyer.id) {
                        // Prodavac je dao ovu recenziju kupcu za ovaj proizvod
                        reviewedProductIds.add(r.productId);
                    }
                });
            }
        });

        // 2️⃣ Pronadji recenzije koje je prodavac dobio za te proizvode
        if (currentUser.reviews) {
            currentUser.reviews.forEach(r => {
                // Ovo su recenzije koje je prodavac DOBIO od kupaca (nemaju targetUserId)
                if (r.targetUserId) {
                    return; // Ovo je recenzija koju je prodavac DAO kupcu
                }
                
                if (reviewedProductIds.has(r.productId)) {
                    receivedReviews.push({
                        reviewId: r.id,
                        buyerId: r.user.id,
                        buyerName: r.user.username,
                        reviewerId: r.user.id,
                        reviewerName: r.user.username,
                        grade: r.grade,
                        comment: r.comment,
                        date: r.date,
                        productId: r.productId,
                        source: "Kupac ➜ Ja",
                        type: "received"
                    });
                }
            });
        }
    }

    // 3️⃣ Sortiraj po datumu (najnovije prvo)
    receivedReviews.sort((a, b) => {
        const dateA = new Date(a.date.split('. ').reverse().join('-'));
        const dateB = new Date(b.date.split('. ').reverse().join('-'));
        return dateB - dateA;
    });

    res.status(200).json({ reviews: receivedReviews });
};