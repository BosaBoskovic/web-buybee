const express = require("express");
const app = express();

// Middleware da Express zna da radi sa JSON-om
app.use(express.json());

const productRoutes = require("./routes/productRoutes");

app.use("/products",productRoutes);

// Pokretanje servera
const PORT = 8080;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
