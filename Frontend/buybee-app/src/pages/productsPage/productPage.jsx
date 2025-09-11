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
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedProductId, setSelectedProductId] = useState(null);
    const productsList = useProductsList();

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
            saleType: "fixedPrice",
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
                    dispatch({
                        type: productActions.UPDATE,
                        payload: response.data,
                    });
                });
        }
    };

    const handleRowClick = (product) => {
        setSelectedProduct(product);
        setSelectedProductId(product.id);
    };

    return (
        <div id="web-shop">
            <h1>BuyBee</h1>
            <div id="products">
                {mode == "BROWSE" && (
                    <>
                        <h2>Products list</h2>

                        <div className="buttons-row">
                            <button className="Send" onClick={showForm}>
                                Add Product
                            </button>
                        </div>

                        <ProductTable
                            products={products}
                            selectedProductId={selectedProductId}
                            onRowClick={handleRowClick}
                        />
                    </>
                )}

                {(mode === "CREATE" || mode === "EDIT") && (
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
    );
}
