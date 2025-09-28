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
    const [offerPrice, setOfferPrice] = useState("");

    const userId = localStorage.getItem("userId") || 2;

    const statusMap = {
        InProgress: "Dostupan",
        Sold: "Prodat",
        Declined: "Odbijeno",
        Canceled: "Otkazano",
    };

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

    const handleBuy = () => {
        axios
            .post(`http://localhost:5000/products/${id}/buy`, { userId })
            .then((res) => {
                alert(res.data.message);
                setProduct(res.data.product);
            })
            .catch((err) => alert("Greška: " + err.response?.data?.message));
    };

    const handleOffer = () => {
        if (!offerPrice || Number(offerPrice) <= product.price) {
            alert("Ponuda mora biti veća od trenutne cene!");
            return;
        }

        axios
            .post(`http://localhost:5000/products/${id}/buy`, {
                userId,
                offerPrice: Number(offerPrice),
            })
            .then((res) => {
                alert(res.data.message);
                setProduct(res.data.product);
                setOfferPrice("");
            })
            .catch((err) => alert("Greška: " + err.response?.data?.message));
    };
    const getCurrentPrice = () => {
        if (product.saleType === "auction" && product.offers?.length > 0) {
            return Math.max(...product.offers.map((o) => o.price));
        }
        return product.price;
    };

    const handleCancel = () => {
        const currentPrice = getCurrentPrice();

        if (!offerPrice || Number(offerPrice) <= currentPrice) {
            alert(
                `Ponuda mora biti veća od trenutne cene (${currentPrice} RSD)!`
            );
            return;
        }
        axios
            .post(`http://localhost:5000/products/${id}/cancel`, { userId })
            .then((res) => {
                alert(res.data.message);
                setProduct(res.data.product);
            })
            .catch((err) => alert("Greška: " + err.response?.data?.message));
    };

    if (loading) return <div>Loading...</div>;
    if (!product) return <div>Product is not found.</div>;

    const isSeller =
        loggedUser?.role === "Prodavac" && loggedUser?.id === product.seller.id;
    const canEndAuction =
        isSeller &&
        product.saleType === "auction" &&
        product.status === "InProgress";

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
                {loggedUser?.role === "Prodavac" &&
                    loggedUser.id === product.seller.id && (
                        <>
                            <button
                                className="Update"
                                onClick={() =>
                                    setMode(mode === "EDIT" ? "VIEW" : "EDIT")
                                }
                            >
                                {mode === "EDIT" ? "Otkaži" : "Update"}
                            </button>

                            <button className="Delete" onClick={handleDelete}>
                                Delete
                            </button>

                            {canEndAuction && (
                                <button
                                    className="EndAuction"
                                    onClick={handleEndAuction}
                                >
                                    Završi aukciju
                                </button>
                            )}
                        </>
                    )}
            </div>

            {mode === "VIEW" ? (
                <div className="product-details">
                    <h2>{product.name}</h2>
                    <p>
                        <strong>Description:</strong> {product.description}
                    </p>
                    <p>
                        <strong>Category:</strong> {product.category?.name}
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
                    {product.saleType === "fixedPrice" &&
                        product.status === "InProgress" && (
                            <button onClick={handleBuy}>Kupi odmah</button>
                        )}

                    {product.saleType === "auction" &&
                        product.status === "InProgress" && (
                            <div>
                                <input
                                    type="number"
                                    placeholder="Ponudi cenu"
                                    value={offerPrice}
                                    onChange={(e) =>
                                        setOfferPrice(e.target.value)
                                    }
                                />
                                <button onClick={handleOffer}>
                                    Ponudi cenu
                                </button>
                            </div>
                        )}
                    {product.status === "Obrada" && (
                        <button onClick={handleCancel}>Otkaži kupovinu</button>
                    )}

                    {product.status === "Odobreno" && (
                        <p style={{ color: "green" }}>
                            ✅ Kupovina je odobrena!
                        </p>
                    )}
                    {product.status === "Odbijeno" && (
                        <p style={{ color: "red" }}>
                            ❌ Kupovina je odbijena. Razlog:{" "}
                            {product.rejectionReason}
                        </p>
                    )}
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
