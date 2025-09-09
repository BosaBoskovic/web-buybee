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
                    dispatch({ type: productActions.ADD, payload: response.data });
                });
        } else if (mode === "EDIT") {
            axios
                .put(`http://localhost:5000/products/${selectedProduct.id}`, selectedProduct)
                .then((response) => {
                    alert("Proizvod uspešno izmenjen");
                    setMode("BROWSE");
                    dispatch({ type: productActions.UPDATE, payload: response.data });
                });
        }
    };

    const startEdit = () => {
        if (!selectedProduct) {
            alert("Molimo izaberite proizvod za izmenu");
            return;
        }
        setMode("EDIT");
    };

    const deleteSelectedProduct = () => {
        if (!selectedProduct) {
            alert("Molimo izaberite proizvod za brisanje");
            return;
        }
        axios.delete(`http://localhost:5000/products/${selectedProduct.id}`).then(() => {
            dispatch({ type: productActions.DELETE, payload: selectedProduct.id });
            setSelectedProduct(null);
            setSelectedProductId(null);
        });
    };

    const handleRowClick = (product) => {
        setSelectedProduct(product);
        setSelectedProductId(product.id);
    };

    return (
        <div id="web-shop">
            <h1>BuyBee</h1>
            <div id="products">
                <h3>Products list</h3>

                <div className="buttons-row">
                    <button className="dodaj" onClick={showForm}>Dodaj</button>
                    <button className="izmeni" onClick={startEdit}>Izmeni</button>
                    <button className="obrisi" onClick={deleteSelectedProduct}>Obriši</button>
                </div>

                <ProductTable
                    products={products}
                    selectedProductId={selectedProductId}
                    onRowClick={handleRowClick}
                />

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
