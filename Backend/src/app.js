const express = require("express");
const cors = require("cors");
const multer = require("multer");
const app = express();
const path = require("path");

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(cors());
// app.use(express.json());

const productRoutes = require("./routes/productRoutes");
app.use("/products", productRoutes);

const userRoutes = require("./routes/UserRoutes");
app.use("/users", userRoutes);

const categoryRoutes = require("./routes/categoryRoutes");
app.use("/categories", categoryRoutes);

const reportRoutes = require("./routes/reportRoutes");
app.use("/reports", reportRoutes);

const suspiciousUserRoutes = require("./routes/suspiciousUserRoutes");
app.use("/suspicious-users", suspiciousUserRoutes);

app.use('/uploads', express.static('uploads'));

// Multer konfiguracija
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// Upload endpoint
app.post('/api/upload', upload.array('images'), (req, res) => {
  const urls = req.files.map(file => `/uploads/${file.filename}`);
  res.json({ urls });
});


// Pokretanje servera
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
