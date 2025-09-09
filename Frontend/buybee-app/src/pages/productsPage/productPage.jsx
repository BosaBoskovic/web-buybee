import { useEffect, useReducer, useState } from "react";
import axios from "axios";
import ProductForm from "./components/productForm";
import ProductTable from "./components/productTable";
import { productActions, productsReducer } from "./productsReducer";
import { useProductsList } from "../../hooks/useProductsList.js";
import "./ProductsPage.css";

export default function ProductsPage() {
    const [products, dispatch] = useReducer(productsReducer, []);
    const [mode, setMode] = useState("BROWSE");
    const [selectedProduct, setSelectedProduct] = useState({
        name: "",
        price: "",
        description: "",
    });
    const productsList = useProductsList();
    console.log("productsList iz hook-a:", productsList);

    useEffect(() => {
        dispatch({ type: productActions.SET, payload: productsList || [] });
    }, [productsList]);

    const showForm = () => {
        setMode("CREATE");
        setSelectedProduct({
            name: "",
            price: "",
            description: "",
            category: "clothes",
            saleTypes: "fixedPrice",
            datePosted: "",
        });
    };

    const handleSubmit = () => {
        if (mode === "CREATE") {
            axios
                .post("http://localhost:5000/products", selectedProduct)
                .then((response) => {
                    alert("Novi proizvod uspešno kreiran");
                    setMode("BROWSE");
                    // Dodaj novi proizvod u stanje
                    dispatch({
                        type: productActions.ADD,
                        payload: response.data,
                    });
                });
        } else if (mode === "EDIT") {
            axios
                .put(
                    `http://localhost:5000/products/${selectedProduct.id}`,
                    selectedProduct
                )
                .then((response) => {
                    alert("Proizvod uspešno izmenjen");
                    setMode("BROWSE");
                    // Izmeni postojeći proizvod u stanju
                    dispatch({
                        type: productActions.UPDATE,
                        payload: response.data,
                    });
                });
        }
    };
    const startEdit = (product) => {
        setSelectedProduct(product);
        setMode("EDIT");
    };

    const deleteProduct = (id) => {
        axios.delete(`http://localhost:5000/products/${id}`).then(() => {
            dispatch({ type: productActions.DELETE, payload: id });
        });
    };

    return (
        <div id="web-shop">
            <h1>BuyBee</h1>

            <div id="products">
                <div>
                    <h3>Products list</h3>
                    <ProductTable
                        products={products}
                        onEdit={startEdit}
                        onDelete={deleteProduct}
                    />
                </div>

                <p>
                    <button className="dodaj" onClick={showForm}>
                        Dodaj
                    </button>
                </p>

                {(mode === "CREATE" || mode === "EDIT") && (
                    <ProductForm
                        handleSubmit={handleSubmit}
                        selectedProduct={selectedProduct}
                        setSelectedProduct={setSelectedProduct}
                        mode={mode}
                    />
                )}
            </div>
        </div>
    );
}
