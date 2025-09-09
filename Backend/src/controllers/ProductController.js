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

exports.getAllProducts = (req, res) => {
    const products = readJSON(productsFilePath);

    res.status(200).json(products);
};

exports.getProduct = (req, res) => {
    const products = readJSON(productsFilePath);

    const id = parseInt(req.params.id);
    const product = products.find((p) => p.id === id);

    res.status(200).json(product);
};

exports.updateProduct = (req, res) => {
    let products = readJSON(productsFilePath);

    const id = parseInt(req.params.id);
    let product = products.find((p) => p.id === id);

    const { name, description, category, price, saleType, datePosted } =
        req.body;

    product.name = name;
    product.description = description;
    product.category = category;
    product.price = price;
    product.saleType = saleType;
    product.datePosted = datePosted;

    products = products.map((p) => (p.id === id ? product : p));
    writeJSON(productsFilePath, products);

    res.status(201).json(product);
};

exports.deleteProduct = (req, res) => {
    let products = readJSON(productsFilePath);

    const id = parseInt(req.params.id);

    if (id === -1) {
        return res.status(404).json({ message: "product not found." });
    }

    products = products.filter((p) => p.id !== id);

    writeJSON(productsFilePath, products);

    res.status(200).json(products);
};
