const { readJSON } = require("../utils/fileHelper");
const path = require("path");

const usersFilePath = path.join(__dirname, "../../data/users.json");

exports.requireLogin = (req, res, next) => {
    const userId = req.headers["user-id"]; // za sada jednostavno preko headera
    if (!userId) {
        return res.status(401).json({ message: "Morate biti prijavljeni." });
    }

    const users = readJSON(usersFilePath);
    const user = users.find(u => u.id === parseInt(userId));
    if (!user) {
        return res.status(401).json({ message: "Nepostojeći korisnik." });
    }

    req.user = user; // dodajemo user u request
    next();
};

exports.requireAdmin = (req, res, next) => {
    if (req.user.role !== "Admin") {
        return res.status(403).json({ message: "Pristup samo za administratore." });
    }
    next();
};
