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
        password, // kasnije možemo ubaciti bcrypt da se šifruje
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
