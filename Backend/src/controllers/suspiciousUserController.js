const path = require("path");
const fs = require("fs");
const { readJSON, writeJSON } = require("../utils/fileHelper");
const { sendEmail } = require("../utils/emailHelper");

const cancellationsFilePath = path.join(__dirname, "../../data/cancellations.json");
const usersFilePath = path.join(__dirname, "../../data/users.json");
const productsFilePath = path.join(__dirname, "../../data/products.json");

console.log("📁 Cancellations putanja:", path.resolve(cancellationsFilePath));
// Dodaj otkazivanje (poziva se iz cancelPurchase)
exports.recordCancellation = (userId, productId) => {
    console.log(`🔵 recordCancellation pozvana sa: userId=${userId}, productId=${productId}`);
    console.log(`🔵 Putanja do fajla: ${cancellationsFilePath}`);
    
    try {
        const cancellations = readJSON(cancellationsFilePath);
        console.log(`🔵 Trenutno otkazivanja u fajlu: ${cancellations.length}`);
        
        const newCancellation = {
            id: cancellations.length > 0 ? Math.max(...cancellations.map(c => c.id)) + 1 : 1,
            userId,
            productId,
            date: new Date().toISOString(),
            timestamp: Date.now()
        };

        cancellations.push(newCancellation);
        writeJSON(cancellationsFilePath, cancellations);
        
        console.log(`✅ Otkazivanje zabeleženo: User ${userId}, Product ${productId}`);
        console.log(`✅ Novo stanje: ${cancellations.length} otkazivanja`);
    } catch (error) {
        console.error(`❌ GREŠKA u recordCancellation:`, error);
    }
};

// Proveri da li je korisnik sumnjiv (više od 5 otkazivanja u poslednjih 30 dana)
const isSuspicious = (userId) => {
    const cancellations = readJSON(cancellationsFilePath);
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    
    const recentCancellations = cancellations.filter(c => 
        c.userId === userId && c.timestamp > thirtyDaysAgo
    );

    return recentCancellations.length > 5;
};

// GET svi sumnjivi korisnici
exports.getSuspiciousUsers = (req, res) => {
    const users = readJSON(usersFilePath);
    const cancellations = readJSON(cancellationsFilePath);
    const products = readJSON(productsFilePath);
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

    const suspiciousUsers = users
        .filter(u => u.role === "Kupac" && !u.blocked)
        .map(user => {
            const recentCancellations = cancellations.filter(c => 
                c.userId === user.id && c.timestamp > thirtyDaysAgo
            );

            if (recentCancellations.length > 5) {
                // Dodaj detalje o otkazivanjima
                const cancellationDetails = recentCancellations.map(c => {
                    const product = products.find(p => p.id === c.productId);
                    return {
                        ...c,
                        productName: product?.name || "Nepoznat proizvod",
                        date: new Date(c.timestamp).toLocaleDateString("sr-RS")
                    };
                });

                return {
                    id: user.id,
                    username: user.username,
                    name: user.name,
                    surname: user.surname,
                    email: user.email,
                    cancellationCount: recentCancellations.length,
                    cancellations: cancellationDetails
                };
            }
            return null;
        })
        .filter(u => u !== null);

    res.status(200).json(suspiciousUsers);
};

// Blokiraj sumnjivog korisnika
exports.blockSuspiciousUser = (req, res) => {
    const userId = parseInt(req.params.userId);
    const { reason } = req.body;
    
    let users = readJSON(usersFilePath);
    let products = readJSON(productsFilePath);

    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronađen." });
    }

    if (user.role !== "Kupac") {
        return res.status(400).json({ message: "Samo kupci mogu biti blokirani ovom opcijom." });
    }

    // Blokiraj korisnika
    user.blocked = true;
    user.blockReason = reason || "Česta otkazivanja kupovina";
    user.blockedDate = new Date().toISOString();

    // Otkaži sve njegove aktivne kupovine (status "Obrada")
    products = products.map(p => {
        if (p.buyerId === userId && p.status === "Obrada") {
            p.status = "InProgress";
            p.buyerId = null;
        }
        return p;
    });

    writeJSON(usersFilePath, users);
    writeJSON(productsFilePath, products);

    // Pošalji mejl korisniku
    if (user.email) {
        sendEmail({
            to: user.email,
            subject: "Vaš nalog je blokiran - BuyBee",
            text: `Poštovani ${user.name},\n\nVaš nalog na BuyBee platformi je blokiran zbog čestog otkazivanja kupovina.\n\nRazlog: ${reason || "Više od 5 otkazivanja u poslednjih 30 dana"}\n\nMolimo vas da kontaktirate podršku ako smatrate da je došlo do greške.\n\nBuyBee Tim`
        }).catch(err => console.error("Greška pri slanju mejla:", err));
    }

    res.status(200).json({ message: "Korisnik uspešno blokiran.", user });
};