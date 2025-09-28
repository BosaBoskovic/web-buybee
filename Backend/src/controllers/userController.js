const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");
const { getNextId } = require("../utils/idHelper");

const usersFilePath = path.join(__dirname, "../../data/users.json");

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
        profilePicture:"",
        description:"",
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
        return res.status(403).json({ message: "Ne možete menjati tuđi profil." });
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
        password,          // nova lozinka
        currentPassword    // za potvrdu
    } = req.body;

    // ako menja osetljive podatke → proveri currentPassword
    if ((username && username !== user.username) ||
        (email && email !== user.email) ||
        (password && password !== user.password)) {

        if (!currentPassword) {
            return res.status(400).json({ message: "Unesite trenutnu lozinku." });
        }
        if (currentPassword !== user.password) {
            return res.status(401).json({ message: "Pogrešna trenutna lozinka." });
        }
    }

    // ažuriranje osnovnih podataka
    if (name) user.name = name;
    if (surname) user.surname = surname;
    if (phone) user.phone = phone;
    if (birthDate) user.birthDate = birthDate;
    if (description) user.description = description;
    if (profilePicture) user.profilePicture = profilePicture;

    // ažuriranje osetljivih podataka
    if (username) user.username = username;
    if (email) user.email = email;
    if (password) user.password = password;

    // snimi nazad u fajl
    users = users.map((u) => (u.id === userId ? user : u));
    writeJSON(usersFilePath, users);

    res.status(200).json({ message: "Profil uspešno ažuriran!", user });
};
//Pregled profila drugih korisnika
exports.getUserProfile = (req, res) => {
    const users = readJSON(usersFilePath);
    const products = readJSON(path.join(__dirname, "../../data/products.json"));

    const userId = parseInt(req.params.id);
    const user = users.find((u) => u.id === userId);

    if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronađen." });
    }

    let userProducts = [];
    let userReviews = user.reviews || [];

    if (user.role === "Prodavac") {
        userProducts = products.filter(
            (p) => p.seller?.id === user.id && !p.deleted
        );
    } else if (user.role === "Kupac") {
        userProducts = products.filter(
            (p) => user.products.includes(p.id) && !p.deleted
        );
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
        averageGrade: user.averageGrade,
    };

    res.status(200).json(profile);
};
