const Product = require("../models/models");

const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");
const { getNextId } = require("../utils/idHelper");

const productsFilePath = path.join(__dirname, "../../data/products.json");

exports.addProduct = (req, res) => {
    const { name, description, category, price, saleType, datePosted } =
        req.body;

    const products = readJSON(productsFilePath);

    const id = getNextId(products);

    const newProduct = {
        id,
        name,
        description,
        category,
        price,
        saleType,
        datePosted,
    };

    products.push(newProduct);
    writeJSON(productsFilePath, products);

    res.status(201).json(newProduct);
};
