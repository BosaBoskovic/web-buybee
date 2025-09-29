import { useEffect, useReducer, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ProductForm from "./components/productForm";
import ProductTable from "./components/productTable";
import { productActions, productsReducer } from "./productsReducer";
import { useProductsList } from "../../hooks/useProductsList.js";
import "./ProductsPage.css";
import "../headerPages/headerPage.css";

export default function ProductsPage() {
    const [products, dispatch] = useReducer(productsReducer, []);
    const [mode, setMode] = useState("BROWSE");
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [user, setUser] = useState(() => {
        return JSON.parse(localStorage.getItem("loggedUser"));
    });
    const productsList = useProductsList();
    const navigate = useNavigate();

    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
    const isSeller = user?.role === "Prodavac";

    useEffect(() => {
        dispatch({ type: productActions.SET, payload: productsList || [] });
    }, [productsList]);

    const showForm = () => {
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

    setMode("CREATE");

    // Popravljeno: dodato images i location
    setSelectedProduct({
        name: "",
        price: "",
        description: "",
        category: "",
        saleType: "fixedPrice",
        images: [], // OBAVEZNO
        location: {
            longitude: "",
            latitude: "",
            street: "",
            city: "",
            postalCode: "",
        },
    });
};

    const handleSubmit = () => {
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

    if (mode === "CREATE") {
        const payload = {
            ...selectedProduct,
            price: Number(selectedProduct.price), // OBAVEZNO broj
        };

        axios
            .post("http://localhost:5000/products", payload, {
                headers: { "user-id": userId },
            })
            .then((response) => {
                alert("Novi proizvod uspešno kreiran");
                setMode("BROWSE");
                dispatch({ type: productActions.ADD, payload: response.data });
            })
            .catch((err) => {
                console.log(err.response?.data); // vidi razlog
                alert(
                    err.response?.data?.message || "Greška pri dodavanju proizvoda"
                );
            });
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
