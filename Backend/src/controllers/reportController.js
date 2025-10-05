const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");

const reportsFilePath = path.join(__dirname, "../../data/reports.json");
const usersFilePath = path.join(__dirname, "../../data/users.json");

// Podnošenje prijave
exports.createReport = (req, res) => {
    const { reportedUserId, reason, productId } = req.body;
    const reporterId = req.user.id;

    if (!reportedUserId || !reason) {
        return res.status(400).json({ message: "Sva polja su obavezna." });
    }

    const users = readJSON(usersFilePath);
    const reportingUser = users.find(u => u.id === reporterId);
    const reportedUser = users.find(u => u.id === parseInt(reportedUserId));

    if (!reportedUser) {
        return res.status(404).json({ message: "Prijavljeni korisnik nije pronađen." });
    }

    // Provera da kupac prijavljuje prodavca ili obrnuto
    if (reportingUser.role === "Kupac" && reportedUser.role !== "Prodavac") {
        return res.status(400).json({ message: "Kupac može prijaviti samo prodavca." });
    }
    if (reportingUser.role === "Prodavac" && reportedUser.role !== "Kupac") {
        return res.status(400).json({ message: "Prodavac može prijaviti samo kupca." });
    }

    const reports = readJSON(reportsFilePath);

    const newReport = {
        id: reports.length > 0 ? Math.max(...reports.map(r => r.id)) + 1 : 1,
        reason,
        date: new Date().toLocaleDateString("sr-RS"),
        productId,
        reportedUser: {
            id: reportedUser.id,
            username: reportedUser.username,
            role: reportedUser.role
        },
        reportingUser: {
            id: reportingUser.id,
            username: reportingUser.username,
            role: reportingUser.role
        },
        status: "Pending" // Pending, Declined, Accepted
    };

    reports.push(newReport);
    writeJSON(reportsFilePath, reports);

    res.status(201).json({ message: "Prijava uspešno podneta.", report: newReport });
};

// Pregled svih prijava (samo admin)
exports.getAllReports = (req, res) => {
    const reports = readJSON(reportsFilePath);
    res.status(200).json(reports);
};

// Prihvatanje prijave (admin)
exports.acceptReport = (req, res) => {
    const reportId = parseInt(req.params.id);
    let reports = readJSON(reportsFilePath);

    const report = reports.find(r => r.id === reportId);
    if (!report) {
        return res.status(404).json({ message: "Prijava nije pronađena." });
    }

    report.status = "Accepted";
    reports = reports.map(r => r.id === reportId ? report : r);
    writeJSON(reportsFilePath, reports);

    res.status(200).json({ message: "Prijava prihvaćena.", report });
};

// Odbijanje prijave (admin)
exports.declineReport = (req, res) => {
    const reportId = parseInt(req.params.id);
    let reports = readJSON(reportsFilePath);

    const report = reports.find(r => r.id === reportId);
    if (!report) {
        return res.status(404).json({ message: "Prijava nije pronađena." });
    }

    report.status = "Declined";
    reports = reports.map(r => r.id === reportId ? report : r);
    writeJSON(reportsFilePath, reports);

    res.status(200).json({ message: "Prijava odbijena.", report });
};