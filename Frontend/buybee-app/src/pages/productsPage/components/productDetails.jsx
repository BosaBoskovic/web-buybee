import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import ProductForm from "./productForm.jsx";
import "./ProductDetails.css";

export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [mode, setMode] = useState("VIEW");
    const [loading, setLoading] = useState(true);
    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
    const isSeller =
        loggedUser?.role === "Prodavac" && loggedUser?.id === product.seller.id;
    const canEndAuction =
        isSeller &&
        product.saleType === "auction" &&
        product.status === "InProgress";

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await axios.get(
                    `http://localhost:5000/products/${id}`
                );
                setProduct(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Error while loading:", error);
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleUpdate = () => {
        axios
            .put(`http://localhost:5000/products/${id}`, product)
            .then(() => {
                alert("Product successfully updated!");
                setMode("VIEW");
            })
            .catch((error) => {
                console.error("Error while updating:", error);
                alert("Error while updating");
            });
    };

    const handleDelete = () => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            axios
                .delete(`http://localhost:5000/products/${id}`)
                .then(() => {
                    alert("Proizvod uspešno obrisan!");
                    navigate("/products");
                })
                .catch((error) => {
                    console.error("Error while deleting:", error);
                    alert("Error while deleting");
                });
        }
    };

    const handleEndAuction = () => {
        axios
            .post(
                `http://localhost:5000/products/${product.id}/end-auction`,
                {},
                {
                    headers: { "user-id": loggedUser.id },
                }
            )
            .then((res) => {
                alert(res.data.message);
                // osvežavamo proizvod lokalno
                setProduct(res.data.product);
            })
            .catch((err) => {
                alert(
                    err.response?.data?.message ||
                        "Greška pri završetku aukcije"
                );
            });
    };

    if (loading) return <div>Loading...</div>;
    if (!product) return <div>Product is not found.</div>;

    return (
        <div id="web-shop">
            <h1>Product Details</h1>

            <div className="buttons-row">
                <button
                    className="AllProducts"
                    onClick={() => navigate("/products")}
                >
                    All products
                </button>
                <button
                    className="Update"
                    onClick={() => setMode(mode === "EDIT" ? "VIEW" : "EDIT")}
                >
                    {mode === "EDIT" ? "Otkaži" : "Update"}
                </button>
                <button className="Delete" onClick={handleDelete}>
                    Delete
                </button>
                {canEndAuction && (
                    <button className="EndAuction" onClick={handleEndAuction}>
                        Završi aukciju
                    </button>
                )}
            </div>

            {mode === "VIEW" ? (
                <div className="product-details">
                    <h2>{product.name}</h2>
                    <p>
                        <strong>ID:</strong> {product.id}
                    </p>
                    <p>
                        <strong>Price:</strong> {product.price} RSD
                    </p>
                    <p>
                        <strong>Description:</strong> {product.description}
                    </p>
                    <p>
                        <strong>Category:</strong> {product.category.name}
                    </p>
                    <p>
                        <strong>Sale Type:</strong> {product.saleType}
                    </p>
                    <p>
                        <strong>Date Posted:</strong> {product.datePosted}
                    </p>
                </div>
            ) : (
                <ProductForm
                    handleSubmit={handleUpdate}
                    selectedProduct={product}
                    setSelectedProduct={setProduct}
                    mode="EDIT"
                />
            )}
        </div>
    );
}
