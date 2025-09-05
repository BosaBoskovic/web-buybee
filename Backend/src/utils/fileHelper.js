const fs = require("fs");
const path = require("path");

function readJSON(filePath) {
    const absolutePath = path.isAbsolute(filePath)
        ? filePath
        : path.join(__dirname, "../../", filePath);

    if (!fs.existsSync(absolutePath)) {
        fs.writeFileSync(absolutePath, "[]");
    }

    const data = fs.readFileSync(absolutePath, "utf-8");
    return JSON.parse(data);
}

function writeJSON(filePath, data) {
    const absolutePath = path.isAbsolute(filePath)
        ? filePath
        : path.join(__dirname, "../../", filePath);

    fs.writeFileSync(absolutePath, JSON.stringify(data, null, 2));
}

module.exports = { readJSON, writeJSON };
