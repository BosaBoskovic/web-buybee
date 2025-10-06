const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");
const { sendEmail } = require("../utils/emailHelper");

const reportsFilePath = path.join(__dirname, "../../data/reports.json");
const usersFilePath = path.join(__dirname, "../../data/users.json");
const productsFilePath = path.join(__dirname, "../../data/products.json");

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
            email: reportedUser.email,
            role: reportedUser.role
        },
        reportingUser: {
            id: reportingUser.id,
            username: reportingUser.username,
            email: reportingUser.email,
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

// Prihvatanje prijave (admin) - blokira korisnika i briše proizvode
exports.acceptReport = (req, res) => {
    const reportId = parseInt(req.params.id);
    let reports = readJSON(reportsFilePath);
    let users = readJSON(usersFilePath);
    let products = readJSON(productsFilePath);

    const report = reports.find(r => r.id === reportId);
    if (!report) {
        return res.status(404).json({ message: "Prijava nije pronađena." });
    }

    // Blokiraj prijavljenog korisnika
    const reportedUser = users.find(u => u.id === report.reportedUser.id);
    if (reportedUser) {
        reportedUser.blocked = true;

        // Obriši sve proizvode prijavljenog korisnika
        products = products.map(p => {
            if (p.seller.id === reportedUser.id) {
                p.deleted = true;
            }
            return p;
        });

        // Pošalji mejl prijavljenom korisniku
        if (reportedUser.email) {
            sendEmail({
                to: reportedUser.email,
                subject: "Vaš nalog je blokiran - BuyBee",
                text: `Poštovani ${reportedUser.name},\n\nVaš nalog na BuyBee platformi je blokiran zbog prijave korisnika ${report.reportingUser.username}.\n\nRazlog prijave: ${report.reason}\n\nSvi vaši proizvodi su uklonjeni sa platforme.\n\nBuyBee Tim`
            }).catch(err => console.error("Greška pri slanju mejla:", err));
        }
    }

    // Pošalji mejl korisniku koji je podneo prijavu
    const reportingUser = users.find(u => u.id === report.reportingUser.id);
    if (reportingUser?.email) {
        sendEmail({
            to: reportingUser.email,
            subject: "Vaša prijava je prihvaćena - BuyBee",
            text: `Poštovani ${reportingUser.name},\n\nVaša prijava korisnika ${report.reportedUser.username} je prihvaćena.\n\nKorisnik je blokiran i njegovi proizvodi su uklonjeni.\n\nHvala vam na pomoći u održavanju bezbednosti platforme.\n\nBuyBee Tim`
        }).catch(err => console.error("Greška pri slanju mejla:", err));
    }

    // Označi prijavu kao prihvaćenu
    report.status = "Accepted";
    reports = reports.map(r => r.id === reportId ? report : r);

    writeJSON(reportsFilePath, reports);
    writeJSON(usersFilePath, users);
    writeJSON(productsFilePath, products);

    res.status(200).json({ message: "Prijava prihvaćena, korisnik blokiran.", report });
};

// Odbijanje prijave (admin) - šalje razlog odbijanja
exports.declineReport = (req, res) => {
    const reportId = parseInt(req.params.id);
    const { declineReason } = req.body;
    
    let reports = readJSON(reportsFilePath);
    const users = readJSON(usersFilePath);

    const report = reports.find(r => r.id === reportId);
    if (!report) {
        return res.status(404).json({ message: "Prijava nije pronađena." });
    }

    if (!declineReason || !declineReason.trim()) {
        return res.status(400).json({ message: "Razlog odbijanja je obavezan." });
    }

    // Pošalji mejl korisniku koji je podneo prijavu
    const reportingUser = users.find(u => u.id === report.reportingUser.id);
    if (reportingUser?.email) {
        sendEmail({
            to: reportingUser.email,
            subject: "Vaša prijava je odbijena - BuyBee",
            text: `Poštovani ${reportingUser.name},\n\nVaša prijava korisnika ${report.reportedUser.username} je odbijena.\n\nRazlog odbijanja: ${declineReason}\n\nHvala vam na razumevanju.\n\nBuyBee Tim`
        }).catch(err => console.error("Greška pri slanju mejla:", err));
    }

    report.status = "Declined";
    report.declineReason = declineReason;
    reports = reports.map(r => r.id === reportId ? report : r);
    
    writeJSON(reportsFilePath, reports);

    res.status(200).json({ message: "Prijava odbijena.", report });
};