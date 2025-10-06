import { useEffect, useReducer, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import ProductForm from "./components/productForm";
import ProductTable from "./components/productTable";
import { productActions, productsReducer } from "./productsReducer";
import { useProductsList } from "../../hooks/useProductsList.js";
import "./ProductsPage.css";
import "../headerPages/headerPage.css";

export default function ProductsPage({ user }) {
    const [products, dispatch] = useReducer(productsReducer, []);
    const [mode, setMode] = useState("BROWSE");
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedProductId, setSelectedProductId] = useState(null);
    
    const productsList = useProductsList();
    const navigate = useNavigate();
    const location = useLocation();

    const isSeller = user?.role === "Prodavac";

    useEffect(() => {
        console.log("=== useEffect fired ===");
        console.log("location.pathname:", location.pathname);
        console.log("location.search:", location.search);

        if (location.pathname.startsWith("/categories/")) {
            const categoryId = location.pathname.split("/")[2];
            console.log("Category ID detected:", categoryId);
            
            axios
                .get(`http://localhost:5000/categories/${categoryId}/products`)
                .then((res) => {
                    console.log("Products received:", res.data);
                    dispatch({ type: productActions.SET, payload: res.data });
                })
                .catch((err) => console.error("Error:", err));
            return;
        }
        
        const params = new URLSearchParams(location.search);
        const search = params.get("search");
        const category = params.get("category");
        const priceFrom = params.get("priceFrom");
        const priceTo = params.get("priceTo");
        const saleType = params.get("saleType");
        const locationFilter = params.get("location");

        if (search || category || priceFrom || priceTo || saleType || locationFilter) {
            // Napravi query string sa svim parametrima
            const queryString = params.toString();
            
            axios
                .get(`http://localhost:5000/products/search?${queryString}`)
                .then((res) => {
                    console.log("🔍 Search results:", res.data);
                    dispatch({ type: productActions.SET, payload: res.data });
                })
                .catch((err) => console.error(err));
        } else {
            // Ako nema parametara, prikaži sve proizvode
            axios  // ← DODAJ axios ovde!
                .get("http://localhost:5000/products")
                .then((res) => {
                    console.log("📦 All products:", res.data);
                    dispatch({ type: productActions.SET, payload: res.data });
                })
                .catch((err) => console.error("❌ Error loading products:", err));
        }
    }, [location.search, location.pathname]);

    const showForm = () => {
    const userId = user?.id;
    const role = user?.role;

    if (!userId) {
        alert("Morate se ulogovati da biste dodali proizvod!");
        navigate("/users");
        return;
    }

    if (role !== "Prodavac") {
        alert("Samo prodavci mogu da dodaju proizvode!");
        return;
    }

    setMode("CREATE");

    setSelectedProduct({
        name: "",
        price: "",
        description: "",
        category: "",
        saleType: "fixedPrice",
        images: [], 
        location: {
            longitude: "",
            latitude: "",
            street: "",
            city: "",
            postalCode: "",
        },
    });
};

const handleSubmit = async () => {
    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
    const userId = loggedUser?.id;
    const role = loggedUser?.role;

    if (!userId) {
        alert("Morate se ulogovati da biste dodali proizvod!");
        navigate("/users");
        return;
    }

    if (role !== "Prodavac") {
        alert("Samo prodavci mogu da dodaju proizvode!");
        return;
    }

    try {
        let imageUrls = [];

        // 1. Upload NOVIH slika (imageFiles)
        if (selectedProduct.imageFiles && selectedProduct.imageFiles.length > 0) {
            const formData = new FormData();
            selectedProduct.imageFiles.forEach(file => {
                formData.append("images", file);
            });

            const uploadResponse = await axios.post(
                "http://localhost:5000/api/upload",
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );

            imageUrls = uploadResponse.data.urls;
        }

        // 2. Dodaj postojeće slike (ako je EDIT mode) - one koje nisu blob
        const existingImages = selectedProduct.images?.filter(img => !img.startsWith('blob:')) || [];
        const allImages = [...existingImages, ...imageUrls];

        // 3. Pripremi payload
        const payload = {
            name: selectedProduct.name,
            description: selectedProduct.description,
            price: Number(selectedProduct.price),
            saleType: selectedProduct.saleType,
            images: allImages,
            category: typeof selectedProduct.category === 'string' 
                ? selectedProduct.category 
                : selectedProduct.category?.name || "",
            location: selectedProduct.location
        };

        console.log("📦 PAYLOAD:", payload);

        // 4. Pošalji na backend
        let response;
        if (mode === "EDIT") {
            response = await axios.put(
                `http://localhost:5000/products/${selectedProduct.id}`,
                payload,
                { headers: { "user-id": userId } }
            );
        } else {
            response = await axios.post(
                "http://localhost:5000/products",
                payload,
                { headers: { "user-id": userId } }
            );
        }

        console.log("✅ SUCCESS:", response.data);
        alert("Proizvod uspešno sačuvan!");

        // 5. Ažuriraj UI
        if (mode === "CREATE") {
            dispatch({ type: productActions.ADD, payload: response.data });
        } else if (mode === "EDIT") {
            dispatch({ type: productActions.UPDATE, payload: response.data });
        }
        
        setMode("BROWSE");
        setSelectedProduct(null);

    } catch (err) {
        console.error("❌ ERROR:", err);
        alert(err.response?.data?.message || "Greška pri čuvanju proizvoda");
    }
};

    const handleRowClick = (product) => {
        setSelectedProduct(product);
        setSelectedProductId(product.id);
    };

    const handleLogout = () => {
        localStorage.removeItem("loggedUser");
        setUser(null);
    };

    return (
        <>
        <div id="web-shop">
            <div id="products">
                {mode == "BROWSE" && (
                    <>
                        <h2>Products list</h2>

                        <div>
                            {isSeller && (
                                <button className="Send" onClick={showForm}>
                                    Add Product
                                </button>
                            )}
                        </div>

                        <ProductTable
                            products={products}
                            selectedProductId={selectedProductId}
                            onRowClick={handleRowClick}
                        />
                    </>
                )}

                {mode === "CREATE" && (
                    <div className="form-wrapper">
                        <ProductForm
                            className="form"
                            handleSubmit={handleSubmit}
                            selectedProduct={selectedProduct}
                            setSelectedProduct={setSelectedProduct}
                            mode={mode}
                        />
                    </div>
                )}
            </div>
        </div>
        </>
    );
}
