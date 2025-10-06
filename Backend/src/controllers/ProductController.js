const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");
const { getNextId } = require("../utils/idHelper");

const productsFilePath = path.join(__dirname, "../../data/products.json");
const usersFilePath = path.join(__dirname, "../../data/users.json");
const categoriesFilePath = path.join(__dirname, "../../data/categories.json");
const { sendEmail } = require("../utils/emailHelper");
const { recordCancellation } = require("./suspiciousUserController.js");

exports.addProduct = (req, res) => {
    const { name, description, category, price, saleType, images, location } =
        req.body;

    const users = readJSON(usersFilePath);
    const products = readJSON(productsFilePath);
    const categories = readJSON(
        path.join(__dirname, "../../data/categories.json")
    );

    const userId = parseInt(req.headers["user-id"]);
    const user = users.find((u) => u.id === parseInt(userId));

    if (!user)
        return res.status(404).json({ message: "Korisnik nije pronađen." });

    if (user.role !== "Prodavac") {
        return res.status(403).json({
            message: "Samo prodavci mogu dodavati proizvode.",
        });
    }

    let categoryObj = categories.find(
        (c) => c.name.toLowerCase() === category.toLowerCase()
    );
    if (!categoryObj) {
        const newCategoryId = getNextId(categories);
        categoryObj = { id: newCategoryId, name: category };
        categories.push(categoryObj);
        writeJSON(
            path.join(__dirname, "../../data/categories.json"),
            categories
        );
    }

    const id = getNextId(products);
    const datePosted = new Date().toLocaleDateString("sr-RS");

    const newLocation = location
        ? {
            longitude: location.longitude || null,
            latitude: location.latitude || null,
            street: location.street || "",
            city: location.city || "",
            postalCode: location.postalCode || ""
        }
        : null;

    const newProduct = {
        id,
        name,
        description,
        images: images || [],
        category: categoryObj,
        price,
        saleType,
        datePosted,
        deleted: false,
        seller: { id: user.id, username: user.username },
        location: newLocation,
        offers: [],
        status: "InProgress",
    };

    products.push(newProduct);
    user.products.push(newProduct.id);
    writeJSON(productsFilePath, products);
    writeJSON(usersFilePath, users);

    res.status(201).json(newProduct);
};

exports.getAllProducts = (req, res) => {
    let products = readJSON(productsFilePath);

    products = products.filter((p) => !p.deleted);

    res.status(200).json(products);
};

exports.getProduct = (req, res) => {
    const products = readJSON(productsFilePath);

    const id = parseInt(req.params.id);
    const product = products.find((p) => p.id === id);

    res.status(200).json(product);
};

exports.updateProduct = (req, res) => {
    const loggedUserId = parseInt(req.headers["user-id"]);
    let products = readJSON(productsFilePath);

    const id = parseInt(req.params.id);
    let product = products.find((p) => p.id === id);

    if (!product) {
        return res.status(404).json({ message: "Proizvod nije pronađen." });
    }

    if (product.seller.id !== loggedUserId) {
        return res.status(403).json({
            message: "Only the product owner can update the product.",
        });
    }

    if (product.saleType === "auction" && product.offers && product.offers.length > 0) {
        return res.status(400).json({
            message: "Auction product can only be updated if there are no bids."
        });
    }

    // prvo izvuci podatke iz requesta
    const { name, description, category, price, saleType } = req.body;

    // obradi kategoriju
    const categories = readJSON(categoriesFilePath);
    let categoryObj = category;

    if (typeof category === "string") {
        categoryObj = categories.find(c => c.name.toLowerCase() === category.toLowerCase());
        if (!categoryObj) {
            const newCategoryId = getNextId(categories);
            categoryObj = { id: newCategoryId, name: category };
            categories.push(categoryObj);
            writeJSON(categoriesFilePath, categories);
        }
    }

    // update polja
    product.name = name;
    product.description = description;
    product.category = categoryObj; // ✅ ovde ubacujemo pravi objekat
    product.price = price;
    product.saleType = saleType;

    products = products.map((p) => (p.id === id ? product : p));
    writeJSON(productsFilePath, products);

    res.status(200).json(product);
};


exports.deleteProduct = (req, res) => {
    const loggedUserId = parseInt(req.headers["user-id"]);
    let products = readJSON(productsFilePath);

    const id = parseInt(req.params.id);

    if (id === -1) {
        return res.status(404).json({ message: "product not found." });
    }

    const product = products.find((p) => p.id === id);

    if (!product) {
        return res.status(404).json({ message: "Proizvod nije pronađen." });
    }

    if (product.seller.id !== loggedUserId) {
        return res.status(403).json({
            message: "Samo vlasnik proizvoda može da obriše proizvod.",
        });
    }

    product.deleted = true;

    products = products.map((p) => (p.id === id ? product : p));

    writeJSON(productsFilePath, products);

    res.status(200).json(products);
};

//kraj aukcije
exports.endAuction = (req, res) => {
    const loggedUser = req.user;
    const productId = parseInt(req.params.id);

    const products = readJSON(productsFilePath);
    const users = readJSON(usersFilePath);

    const product = products.find((p) => p.id === productId);

    if (!product) {
        return res.status(404).json({ message: "Proizvod nije pronađen." });
    }

    if (product.seller.id !== loggedUser.id) {
        return res
            .status(403)
            .json({ message: "Samo prodavac može završiti aukciju." });
    }

    if (product.saleType !== "auction") {
        return res.status(400).json({ message: "Proizvod nije na aukciji." });
    }

    if (!product.offers || product.offers.length === 0) {
        return res.status(400).json({ message: "Ne postoji nijedna ponuda." });
    }

    const highestOffer = product.offers.sort((a, b) => b.price - a.price)[0];
    const buyerId = highestOffer.userId;

    if (!buyerId) {
        return res.status(400).json({ message: "Ponuda nema validnog kupca." });
    }

    product.price = highestOffer.price;
    product.buyerId = buyerId;
    product.status = "Obrada";

    const buyer = users.find((u) => u.id === buyerId);
    if (!buyer.products) buyer.products = [];
    buyer.products.push(product.id);

    const seller = users.find((u) => u.id === product.seller.id);
    if (seller && seller.products) {
        seller.products = seller.products.filter((pid) => pid !== product.id);
    }

    writeJSON(productsFilePath, products);
    writeJSON(usersFilePath, users);

    // Pošalji mejl pobedniku aukcije
    if (buyer?.email) {
        sendEmail({
            to: buyer.email,
            subject: `Pobedili ste na aukciji: ${product.name}`,
            text: `Čestitamo ${buyer.name}!\n\nPobedili ste na aukciji za proizvod "${product.name}".\n\nVaša ponuda: ${highestOffer.price} RSD\n\nProdavac ${product.seller.username} će uskoro potvrditi prodaju.\n\nHvala što koristite BuyBee!`,
        }).catch(err => console.error("Greška pri slanju mejla pobedniku:", err));
    }

    // Pošalji mejl prodavcu
    if (seller?.email) {
        sendEmail({
            to: seller.email,
            subject: `Aukcija završena: ${product.name}`,
            text: `Poštovani ${seller.name},\n\nAukcija za proizvod "${product.name}" je završena.\n\nPobednik: ${buyer.username}\nKonačna cena: ${highestOffer.price} RSD\n\nMolimo vas da potvrdite prodaju u sistemu.\n\nBuyBee Tim`,
        }).catch(err => console.error("Greška pri slanju mejla prodavcu:", err));
    }

    // Pošalji mejl svim ostalim učesnicima koji nisu pobedili
    const loserIds = product.offers
        .map(o => o.userId)
        .filter((id, index, self) => self.indexOf(id) === index) // ukloni duplikate
        .filter(id => id !== buyerId); // isključi pobednika

    loserIds.forEach(userId => {
        const loser = users.find(u => u.id === userId);
        if (loser?.email) {
            sendEmail({
                to: loser.email,
                subject: `Aukcija završena: ${product.name}`,
                text: `Poštovani ${loser.name},\n\nAukcija za proizvod "${product.name}" je završena.\n\nNažalost, niste pobedili na ovoj aukciji.\nKonačna cena: ${highestOffer.price} RSD\n\nHvala na učešću i nadamo se da ćete pronaći drugi proizvod koji vam se dopada!\n\nBuyBee Tim`,
            }).catch(err => console.error(`Greška pri slanju mejla korisniku ${userId}:`, err));
        }
    });

    res.status(200).json({ message: "Aukcija završena.", product });
};

exports.buyProduct = async (req, res) => {
    const products = readJSON(productsFilePath);
    const users = readJSON(usersFilePath);

    const productId = parseInt(req.params.id);
    const { userId, offerPrice } = req.body;

    const product = products.find((p) => p.id === productId);
    const buyer = users.find((u) => u.id === parseInt(userId));

    if (!product)
        return res.status(404).json({ message: "Proizvod nije pronađen." });
    if (!buyer)
        return res.status(404).json({ message: "Kupac nije pronađen." });
    if (product.deleted)
        return res.status(400).json({ message: "Proizvod je obrisan." });
    if (product.status !== "InProgress")
        return res
            .status(400)
            .json({ message: "Proizvod nije dostupan za kupovinu." });

    const seller = users.find(u => u.id === product.seller.id);

    // Fiksna cena
    if (product.saleType === "fixedPrice") {
        product.status = "Obrada";
        product.buyerId = buyer.id;

        // Sačuvaj promene ODMAH
        writeJSON(productsFilePath, products);
        writeJSON(usersFilePath, users);

        // Sada šalji mejlove (async, ne blokiraj odgovor)
        sendEmail({
            to: buyer.email,
            subject: `Kupovina proizvoda: ${product.name}`,
            text: `Poštovani ${buyer.name},\n\nUspešno ste kupili proizvod "${product.name}" od prodavca ${product.seller.username}.\n\nCena: ${product.price} RSD\n\nHvala što koristite BuyBee!`,
        }).catch(err => console.error("Greška pri slanju mejla kupcu:", err));

        if (seller?.email) {
            sendEmail({
                to: seller.email,
                subject: `Prodat proizvod: ${product.name}`,
                text: `Poštovani ${seller.name},\n\nVaš proizvod "${product.name}" je prodat kupcu ${buyer.username}.\n\nCena: ${product.price} RSD\n\nMolimo vas da potvrdite prodaju u sistemu.`,
            }).catch(err => console.error("Greška pri slanju mejla prodavcu:", err));
        }

        return res.status(200).json({ 
            message: "Kupovina uspešno zabeležena. Mejlovi su poslati.", 
            product 
        });
    }
    // Aukcija
    else if (product.saleType === "auction") {
        const offer = Number(offerPrice);
        const highestOffer = product.offers.length
            ? Math.max(...product.offers.map((o) => o.price))
            : product.price;

        if (!offerPrice || offer <= highestOffer) {
            return res
                .status(400)
                .json({ message: "Ponuda mora biti veća od prethodne." });
        }

        // Dodaj ponudu
        product.offers.push({
            id: getNextId(product.offers),
            price: offer,
            userId: buyer.id,
        });

        // Sačuvaj promene ODMAH
        writeJSON(productsFilePath, products);
        writeJSON(usersFilePath, users);

        // Pošalji mejl prodavcu o novoj ponudi (async)
        if (seller?.email) {
            sendEmail({
                to: seller.email,
                subject: `Nova ponuda na aukciji: ${product.name}`,
                text: `Poštovani ${seller.name},\n\nKorisnik ${buyer.username} je ponudio ${offer} RSD za vaš proizvod "${product.name}" na aukciji.\n\nPrethodno najveća ponuda: ${highestOffer} RSD\n\nPogledajte aukciju na BuyBee platformi.`,
            }).catch(err => console.error("Greška pri slanju mejla prodavcu:", err));
        }

        return res.status(200).json({ 
            message: "Ponuda uspešno dodata. Mejl je poslat prodavcu.", 
            product 
        });
    }
};

exports.approvePurchase = async (req, res) => {
    const products = readJSON(productsFilePath);
    const users = readJSON(usersFilePath);

    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId);

    if (!product) return res.status(404).json({ message: "Proizvod nije pronađen." });
    if (product.status !== "Obrada") return res.status(400).json({ message: "Kupovina nije u statusu Obrada." });

    const buyer = users.find(u => u.id === product.buyerId);
    if (!buyer) return res.status(404).json({ message: "Kupac nije pronađen." });

    const seller = users.find(u => u.id === product.seller.id);

    // Promeni status proizvoda
    product.status = "Sold";

    // Dodaj proizvod u listu proizvoda kupca
    if (!buyer.products) buyer.products = [];
    if (!buyer.products.includes(product.id)) {
        buyer.products.push(product.id);
    }

    // Ukloni proizvod iz liste prodavca
    if (seller && Array.isArray(seller.products)) {
        seller.products = seller.products.filter(pid => Number(pid) !== Number(product.id));
    }

    // Sačuvaj promene ODMAH
    writeJSON(productsFilePath, products);
    writeJSON(usersFilePath, users);

    // Pošalji mejl kupcu da je kupovina odobrena
    if (buyer?.email) {
        sendEmail({
            to: buyer.email,
            subject: `Kupovina odobrena: ${product.name}`,
            text: `Poštovani ${buyer.name},\n\nVaša kupovina proizvoda "${product.name}" je odobrena od strane prodavca ${product.seller.username}.\n\nCena: ${product.price} RSD\n\nProizvod je sada vaš!\n\nHvala što koristite BuyBee!`,
        }).catch(err => console.error("Greška pri slanju mejla kupcu:", err));
    }

    // Pošalji mejl prodavcu da je prodaja završena
    if (seller?.email) {
        sendEmail({
            to: seller.email,
            subject: `Prodaja završena: ${product.name}`,
            text: `Poštovani ${seller.name},\n\nUspešno ste završili prodaju proizvoda "${product.name}" kupcu ${buyer.username}.\n\nCena: ${product.price} RSD\n\nČestitamo!\n\nBuyBee Tim`,
        }).catch(err => console.error("Greška pri slanju mejla prodavcu:", err));
    }

    res.status(200).json({ 
        message: "Kupovina odobrena i proizvod dodat kupcu. Mejlovi poslati.", 
        product 
    });
};



exports.rejectPurchase = (req, res) => {
    const products = readJSON(productsFilePath);
    const productId = parseInt(req.params.id);
    const { reason } = req.body;

    const product = products.find((p) => p.id === productId);
    if (!product)
        return res.status(404).json({ message: "Proizvod nije pronađen." });
    if (product.status !== "Obrada")
        return res
            .status(400)
            .json({ message: "Kupovina nije u statusu Obrada." });

    product.status = "Declined";
    product.rejectionReason = reason;

    writeJSON(productsFilePath, products);
    res.status(200).json({ message: "Kupovina odbijena.", product });
};

// Samo cancelPurchase funkcija sa debug logovima

exports.cancelPurchase = (req, res) => {
    console.log("🟢 cancelPurchase funkcija pozvana");
    
    const products = readJSON(productsFilePath);
    const productId = parseInt(req.params.id);
    const { userId } = req.body;

    console.log(`🟢 ProductId: ${productId}, UserId: ${userId}`);

    const product = products.find((p) => p.id === productId);
    
    if (!product) {
        console.log("❌ Proizvod nije pronađen");
        return res.status(404).json({ message: "Proizvod nije pronađen." });
    }
    
    if (product.status !== "Obrada") {
        console.log(`❌ Status nije Obrada, već: ${product.status}`);
        return res.status(400).json({
            message: "Kupovina se može otkazati samo u statusu Obrada.",
        });
    }
    
    if (product.buyerId !== parseInt(userId)) {
        console.log(`❌ BuyerId (${product.buyerId}) ne odgovara userId (${userId})`);
        return res
            .status(403)
            .json({ message: "Ne možete otkazati tuđu kupovinu." });
    }

    product.status = "InProgress";
    product.buyerId = null;

    writeJSON(productsFilePath, products);
    console.log("✅ Proizvod sačuvan, pozivam recordCancellation...");

    // Proveri da li funkcija postoji
    console.log("🟢 recordCancellation tip:", typeof recordCancellation);
    
    try {
        // Zabelezi otkazivanje
        recordCancellation(parseInt(userId), productId);
        console.log("✅ recordCancellation pozvan uspešno");
    } catch (error) {
        console.error("❌ GREŠKA pri pozivu recordCancellation:", error);
    }

    res.status(200).json({ message: "Kupovina otkazana.", product });
};

exports.searchProducts = (req, res) => {
    let products = readJSON(productsFilePath);

    products = products.filter(p => !p.deleted);

    const { search, priceFrom, priceTo, saleType, category, location } = req.query;

    // pretraga po nazivu i opisu
    if (search) {
        const lowerQ = search.toLowerCase();
        products = products.filter(p =>
            p.name.toLowerCase().includes(lowerQ) ||
            p.description.toLowerCase().includes(lowerQ)
        );
    }

    // filtriranje po ceni
    if (priceFrom) {
        products = products.filter(p => Number(p.price) >= Number(priceFrom));
    }
    if (priceTo) {
        products = products.filter(p => Number(p.price) <= Number(priceTo));
    }

    // filtriranje po tipu prodaje
    if (saleType) {
        products = products.filter(p => p.saleType === saleType);
    }

    // filtriranje po kategoriji (upoređujemo ime)
    if (category) {
        products = products.filter(
            p => p.category?.name?.toLowerCase() === category.toLowerCase()
        );
    }

    // filtriranje po lokaciji
    if (location) {
       const lowerLocation = location.toLowerCase();
        products = products.filter(p => {
            if (!p.location) return false;
            
            const city = p.location.city?.toLowerCase() || "";
            const street = p.location.street?.toLowerCase() || "";
            
            return city.includes(lowerLocation) || street.includes(lowerLocation);
    });
    }

    res.status(200).json(products);
};

// GET proizvode kupljene od strane određenog kupca
exports.getPurchasesByUser = (req, res) => {
    const userId = parseInt(req.params.userId);
    const products = readJSON(productsFilePath);
    const users = readJSON(usersFilePath);
    const reports = readJSON(path.join(__dirname, "../../data/reports.json"));

    // proizvodi koje je korisnik kupio i koji su prodati
    const purchasedProducts = products.filter(
      (p) => p.buyerId === userId && p.status === "Sold"
    );
  
    // za svaki proizvod dodaj kompletne podatke o prodavcu (uključujući reviews)
    const enrichedProducts = purchasedProducts.map((p) => {
      const seller = users.find((u) => u.id === p.seller.id);

      const alreadyReported = reports.some(
            (r) =>
                r.reportingUser.id === userId &&
                r.reportedUser.id === p.seller.id &&
                r.productId === p.id
        );

      return {
        ...p,
        seller: {
          id: seller.id,
          username: seller.username,
          reviews: seller.reviews || [],
        },
        reported: alreadyReported,
      };
    });
  
    res.status(200).json(enrichedProducts);
  };
  
  // GET: svi proizvodi koje je prodavac prodao (status "Sold")
  // ProductController.js
// U productController.js, zameni postojeću funkciju getSoldProductsBySeller

exports.getSoldProductsBySeller = (req, res) => {
    const sellerId = parseInt(req.params.sellerId);
    const products = readJSON(productsFilePath);
    const users = readJSON(usersFilePath);
    const reports = readJSON(path.join(__dirname, "../../data/reports.json"));

    const soldProducts = products
        .filter(p => p.seller.id === sellerId && p.status === "Sold" && !p.deleted)
        .map(p => {
            const buyer = users.find(u => u.id === p.buyerId);
            
            //  Proveri da li je prodavac (sellerId) reportovao kupca za OVAJ proizvod
            const isReported = reports.some(r => 
                r.productId === p.id && 
                r.reportingUser.id === sellerId && 
                r.reportedUser.id === buyer?.id
            );

            //  Proveri da li je prodavac ocenio kupca za ovaj proizvod
            const hasRated = buyer?.reviews?.some(r => 
                r.user?.id === sellerId && r.productId === p.id
            ) || false;
            
            return {
                ...p,
                buyer: buyer
                    ? {
                          id: buyer.id,
                          username: buyer.username,
                          reviews: buyer.reviews || []
                      }
                    : null,
                reported: isReported, //  da li je reportovan
                ratedBySeller: hasRated //  da li je ocenjen (čita iz buyer.reviews)
            };
        });

    res.status(200).json(soldProducts);
};