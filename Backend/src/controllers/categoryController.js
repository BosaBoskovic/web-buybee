const path = require("path");
const { readJSON } = require("../utils/fileHelper");

const categoriesFilePath = path.join(__dirname, "../../data/categories.json");
const productsFilePath = path.join(__dirname, "../../data/products.json");

// Prikaz svih kategorija
exports.getAllCategories = (req, res) => {
    const categories = readJSON(categoriesFilePath);
    res.status(200).json(categories);
};

// Prikaz svih proizvoda za određenu kategoriju
exports.getProductsByCategory = (req, res) => {
    const categoryId = parseInt(req.params.id);
    const categories = readJSON(categoriesFilePath);
    const products = readJSON(productsFilePath);

    const category = categories.find(c => c.id === categoryId);
    if (!category) return res.status(404).json({ message: "Kategorija nije pronađena." });

    const filteredProducts = products.filter(
        p => !p.deleted && p.category?.id === categoryId
    );

    res.status(200).json(filteredProducts);
};

// Pretraga kategorija po nazivu
exports.searchCategories = (req, res) => {
    let categories = readJSON(categoriesFilePath);
    const { q } = req.query;

    if (q) {
        const lowerQ = q.toLowerCase();
        categories = categories.filter(c =>
            c.name.toLowerCase().includes(lowerQ)
        );
    }

    res.status(200).json(categories);
};
