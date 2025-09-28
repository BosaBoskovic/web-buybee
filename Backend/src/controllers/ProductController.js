const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");
const { getNextId } = require("../utils/idHelper");

const productsFilePath = path.join(__dirname, "../../data/products.json");

// exports.addProduct = (req, res) => {
//     const { name, description, category, price, saleType, image, location } =
//         req.body;

//     const products = readJSON(productsFilePath);

//     const id = getNextId(products);
//     const deleted = false;
//     const datePosted = new Date().toLocaleDateString("sr-RS");
//     const newProduct = {
//         id,
//         name,
//         description,
//         category,
//         price,
//         saleType,
//         datePosted,
//         deleted,
//     };

//     newProduct.seller = { id: user.id, username: user.username };
//     products.push(newProduct);
//     writeJSON(productsFilePath, products);

//     res.status(201).json(newProduct);
// };

exports.addProduct = (req, res) => {
    const { name, description, category, price, saleType, image, location } =
        req.body;

    const users = readJSON(usersFilePath);
    const products = readJSON(productsFilePath);
    const categories = readJSON(
        path.join(__dirname, "../../data/categories.json")
    );

    const userId = req.body.userId;
    const user = users.find((u) => u.id === parseInt(userId));

    if (!user)
        return res.status(404).json({ message: "Korisnik nije pronađen." });

    if (user.role !== "Kupac") {
        return res
            .status(403)
            .json({
                message:
                    "Samo korisnici sa ulogom Kupac mogu dodavati proizvode.",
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

    const newProduct = {
        id,
        name,
        description,
        image,
        category: categoryObj,
        price,
        saleType,
        datePosted,
        deleted: false,
        seller: { id: user.id, username: user.username },
        location,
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
    let products = readJSON(productsFilePath);

    const id = parseInt(req.params.id);
    let product = products.find((p) => p.id === id);

    const { name, description, category, price, saleType } = req.body;

    product.name = name;
    product.description = description;
    product.category = category;
    product.price = price;
    product.saleType = saleType;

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

    const product = products.find((p) => p.id === id);
    product.deleted = true;

    products = products.map((p) => (p.id === id ? product : p));

    writeJSON(productsFilePath, products);

    res.status(200).json(products);
};
