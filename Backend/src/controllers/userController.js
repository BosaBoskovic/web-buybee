const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");
const { getNextId } = require("../utils/idHelper");
const { sendEmail } = require("../utils/emailHelper");

const usersFilePath = path.join(__dirname, "../../data/users.json");
const productsFilePath = path.join(__dirname, "../../data/products.json");

// Registracija korisnika
exports.register = (req, res) => {
    const { name, surname, username, email, phone, password, role } = req.body;

    let users = readJSON(usersFilePath);

    // provera da li username ili email već postoje
    const usernameExists = users.some((u) => u.username === username);
    const emailExists = users.some((u) => u.email === email);

    if (usernameExists) {
        return res.status(400).json({ message: "Korisničko ime je zauzeto." });
    }
    if (emailExists) {
        return res
            .status(400)
            .json({ message: "Email adresa je već registrovana." });
    }

    // dodela ID
    const id = getNextId(users);

    const newUser = {
        id,
        name,
        surname,
        username,
        email,
        phone,
        password, //kasnije možemo ubaciti bcrypt da se šifruje
        birthDate: null,
        profilePicture: "",
        description: "",
        role, // "Kupac" ili "Prodavac"
        blocked: false,
        products: [],
        reviews: [],
        averageGrade: 0,
    };

    users.push(newUser);
    writeJSON(usersFilePath, users);

    res.status(201).json({ message: "Registracija uspešna!", user: newUser });
};

// Prijava korisnika
exports.login = (req, res) => {
    const { username, password } = req.body;

    const users = readJSON(usersFilePath);

    const user = users.find(
        (u) => u.username === username && u.password === password
    );

    if (!user) {
        return res
            .status(401)
            .json({ message: "Pogrešno korisničko ime ili lozinka." });
    }

    if (user.blocked) {
        return res.status(403).json({ message: "Ovaj nalog je blokiran." });
    }

    res.status(200).json({ message: "Uspešno prijavljivanje!", user });
};

exports.updateProfile = (req, res) => {
    const userId = parseInt(req.params.id);
    let users = readJSON(usersFilePath);

    let user = users.find((u) => u.id === userId);
    if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronađen." });
    }

    if (req.user.id !== userId) {
        return res
            .status(403)
            .json({ message: "Ne možete menjati tuđi profil." });
    }
    const {
        name,
        surname,
        phone,
        birthDate,
        description,
        profilePicture,
        username,
        email,
        password, // nova lozinka
        currentPassword, // za potvrdu
    } = req.body;

    // ako menja osetljive podatke → proveri currentPassword
    if (
        (username && username !== user.username) ||
        (email && email !== user.email) ||
        (password && password !== user.password)
    ) {
        if (!currentPassword) {
            return res
                .status(400)
                .json({ message: "Unesite trenutnu lozinku." });
        }
        if (currentPassword !== user.password) {
            return res
                .status(401)
                .json({ message: "Pogrešna trenutna lozinka." });
        }
    }

    // ažuriranje osnovnih podataka
    if (name) user.name = name;
    if (surname) user.surname = surname;
    if (phone) user.phone = phone;
    if (birthDate) user.birthDate = birthDate;
    if (description) user.description = description;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;

    // ažuriranje osetljivih podataka
    if (username) user.username = username;
    if (email) user.email = email;
    if (password) user.password = password;

    // snimi nazad u fajl
    users = users.map((u) => (u.id === userId ? user : u));
    writeJSON(usersFilePath, users);

    res.status(200).json({ message: "Profile successfully apdated!", user });
};

// Pregled profila drugih korisnika
exports.getUserProfile = (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Morate biti prijavljeni." });
    }

    const users = readJSON(usersFilePath);
    const products = readJSON(productsFilePath);

    const userId = parseInt(req.params.id);
    const user = users.find((u) => u.id === userId);

    if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronađen." });
    }

    let userProducts = [];
    let userReviews = user.reviews || [];

    if (user.role === "Prodavac") {
        if (user.products && user.products.length > 0) {
            userProducts = products.filter(
                (p) => user.products.includes(p.id) && !p.deleted
            );
        }
    } else if (user.role === "Kupac") {
        if (user.products && user.products.length > 0) {
            userProducts = products.filter(
                (p) => user.products.includes(p.id) && !p.deleted
            );
        }
    }

    let averageGrade = 0;
    if (userReviews.length > 0) {
        averageGrade =
            userReviews.reduce((sum, r) => sum + r.grade, 0) /
            userReviews.length;
        averageGrade = parseFloat(averageGrade.toFixed(2));
    }

    const profile = {
        id: user.id,
        name: user.name,
        surname: user.surname,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profilePicture: user.profilePicture || null,
        description: user.description || "",
        products: userProducts,
        reviews: userReviews,
        averageGrade,
    };

    res.status(200).json(profile);
};

exports.getMyReviews = (req, res) => {
    const userId = parseInt(req.params.userId);
    const users = readJSON(usersFilePath);

    const currentUser = users.find(u => u.id === userId);
    if (!currentUser) {
        return res.status(404).json({ message: "Kupac nije pronađen." });
    }

    // 1. Sve recenzije koje je kupac dao
    const reviewsGiven = currentUser.reviews || [];

    if (reviewsGiven.length === 0) {
        return res.status(200).json({ message: "Nema datih recenzija." , reviews: []});
    }

    // 2. Skupi ID-eve prodavaca kojima je kupac dao recenziju
    const reviewedSellerIds = reviewsGiven.map(r => r.user.id);

    // 3. Za svakog prodavca vratimo samo recenzije koje je kupac dao
    const filteredReviews = users
        .filter(u => reviewedSellerIds.includes(u.id))
        .map(seller => ({
            sellerId: seller.id,
            sellerName: seller.username,
            reviews: seller.reviews.filter(r => r.user.id === userId)
        }));

    res.status(200).json(filteredReviews);
};

// Oceni kupca
exports.rateBuyer = (req, res) => {
    const { buyerId } = req.params;
    const { grade, comment, sellerId, productId } = req.body;
    const users = readJSON(usersFilePath);
    const products = readJSON(productsFilePath);
  
    const buyer = users.find(u => u.id === parseInt(buyerId));
    const seller = users.find(u => u.id === parseInt(sellerId));
    const product = products.find(p => p.id === parseInt(productId));
  
    if (!buyer) return res.status(404).json({ message: "Kupac nije pronađen." });
    if (!seller) return res.status(404).json({ message: "Prodavac nije pronađen." });
    if (!product) return res.status(404).json({ message: "Proizvod nije pronađen." });
  
    // Proveri da li je prodavac stvarno prodao taj proizvod tom kupcu
    if (product.seller.id !== seller.id || product.buyerId !== buyer.id || product.status !== "Sold") {
      return res.status(403).json({ message: "Samo prodavac koji je prodao proizvod može oceniti kupca." });
    }
  
    // Proveri da li je već ocenio tog kupca za taj proizvod
    const alreadyRated = buyer.reviews.some(r => r.user.id === seller.id && r.productId === product.id);
    if (alreadyRated) {
      return res.status(403).json({ message: "Kupac je već ocenjen za ovaj proizvod." });
    }
  
    // Kreiraj novu ocenu
    const newRating = {
      id: getNextId(buyer.reviews),
      grade: Number(grade),
      comment: comment,
      date: new Date().toLocaleDateString("sr-RS"),
      productId: product.id,
      user: {
        id: seller.id,
        username: seller.username
      },
      targetUserId: buyer.id
    };
  
    buyer.reviews.push(newRating);
  
    // Izračunaj prosečnu ocenu kupca
    const total = buyer.reviews.reduce((acc, r) => acc + r.grade, 0);
    buyer.averageGrade = parseFloat((total / buyer.reviews.length).toFixed(2));
  
    writeJSON(usersFilePath, users);
  
    res.status(201).json({ message: "Kupac ocenjen.", rating: newRating, averageGrade: buyer.averageGrade });
  };
  
  // Blokiraj/odblokiraj korisnika (admin)
  exports.toggleBlockUser = (req, res) => {
    console.log("TOGGLE BLOCK USER BODY:", req.body); // dodaj ovu liniju
    const userId = parseInt(req.params.id);
    const { block } = req.body;

    let users = readJSON(usersFilePath);
    const user = users.find(u => u.id === userId);

    if (!user) {
        console.log("User not found");
        return res.status(404).json({ message: "Korisnik nije pronađen." });
    }

    if (user.role === "Admin") {
        console.log("Cannot block admin");
        return res.status(403).json({ message: "Ne možete blokirati administratora." });
    }

    console.log("Blocking user:", user.username, "block:", block);

    user.blocked = block;
    users = users.map(u => u.id === userId ? user : u);
    writeJSON(usersFilePath, users);

    // Pošalji mejl (bez čekanja)
    if (user.email) {
        const subject = block ? "Vaš nalog je blokiran - BuyBee" : "Vaš nalog je odblokiran - BuyBee";
        const text = block 
            ? `Poštovani ${user.name},\n\nVaš nalog je blokiran.\n\nBuyBee Tim`
            : `Poštovani ${user.name},\n\nVaš nalog je odblokiran.\n\nBuyBee Tim`;

        sendEmail({ to: user.email, subject, text })
            .catch(err => console.error("Greška pri slanju mejla:", err));
    }

    console.log("Sending 200 OK response");
    res.status(200).json({ message: block ? "Korisnik blokiran." : "Korisnik odblokiran.", user });
};



// Pregled svih korisnika (admin)
exports.getAllUsers = (req, res) => {
    const users = readJSON(usersFilePath);
    // Ne šalji lozinke
    const sanitizedUsers = users.map(({ password, ...user }) => user);
    res.status(200).json(sanitizedUsers);
};