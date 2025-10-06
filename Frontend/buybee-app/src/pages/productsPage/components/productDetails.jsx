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
    const [showRejectInput, setShowRejectInput] = useState(false);
    const [rejectionReason, setRejectionReason] = useState("");
    const [offerPrice, setOfferPrice] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const userId = loggedUser?.id;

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
        const payload = {
            name: product.name,
            description: product.description,
            price: Number(product.price),
            saleType: product.saleType,
            category: typeof product.category === "object" ? product.category.name : product.category
        };
        
        axios.put(`http://localhost:5000/products/${id}`, payload, {
            headers: { "user-id": loggedUser.id }
        })
        
        
            .then(() => {
                setErrorMessage("");
                alert("Product successfully updated!");
                setMode("VIEW");
                navigate(`/products/${id}`);
            })
            .catch((error) => {
                const msg = error.response?.data?.message || "Error while updating.";
                setErrorMessage(msg);
            });
    };

    const handleDelete = () => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            axios
                .delete(`http://localhost:5000/products/${id}`, {
                headers: { "user-id": loggedUser.id }
            })
            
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

    const handleOffer = () => {
        const currentPrice = getCurrentPrice();
        if (!offerPrice || Number(offerPrice) <= currentPrice) {
            alert(`Ponuda mora biti veća od trenutne cene (${currentPrice} RSD)!`);
            return;
        }
    
        axios.post(`http://localhost:5000/products/${id}/buy`, {
            userId: Number(userId),
            offerPrice: Number(offerPrice)
        })
        .then(res => {
            alert(res.data.message);
            setProduct(res.data.product);
            setOfferPrice("");
        })
        .catch(err => {
            alert("Greška: " + (err.response?.data?.message || "nepoznata greška"));
        });        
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

     // Zameni samo handleCancel funkciju u ProductDetails.jsx

const handleCancel = () => {
    console.log("🟡 handleCancel pozvana na frontendu");
    console.log("🟡 ProductId:", id);
    console.log("🟡 UserId:", userId);
    console.log("🟡 Product status:", product.status);
    console.log("🟡 Product buyerId:", product.buyerId);

    // Proveri da li je kupovina u statusu "Obrada"
    if (product.status !== "Obrada") {
        alert("Kupovina se može otkazati samo u statusu Obrada.");
        return;
    }

    // Proveri da li je ulogovani korisnik zaista kupac
    if (product.buyerId !== userId) {
        alert("Ne možete otkazati tuđu kupovinu.");
        return;
    }

    // Pozovi backend
    axios
        .post(`http://localhost:5000/products/${id}/cancel`, { userId })
        .then((res) => {
            console.log("✅ Cancel uspešan:", res.data);
            alert(res.data.message);
            setProduct(res.data.product);
        })
        .catch((err) => {
            console.error(" Greška pri cancel:", err);
            alert("Greška: " + (err.response?.data?.message || "nepoznata greška"));
        });
};

    const handleApprovePurchase = () => {
        axios
            .post(`http://localhost:5000/products/${id}/approve`)
            .then(res => {
                alert(res.data.message);
                setProduct(res.data.product);
            })
            .catch(err => alert("Greška: " + err.response?.data?.message));
    };
    
    const handleRejectPurchase = () => {
        if (!rejectionReason) {
            alert("Unesite razlog odbijanja");
            return;
        }
        axios
            .post(`http://localhost:5000/products/${id}/reject`, { reason: rejectionReason })
            .then(res => {
                alert(res.data.message);
                setProduct(res.data.product);
                setShowRejectInput(false);
                setRejectionReason("");
            })
            .catch(err => alert("Greška: " + err.response?.data?.message));
    };

    const checkUpdateAllowed = () => {
        // ako je prodavac i ako nema ponuda na aukciji
        if (product.seller.id !== loggedUser.id) {
            setErrorMessage("Only the product owner can update the product.");
            return;
        }
    
        if (product.saleType === "auction" && product.offers && product.offers.length > 0) {
            setErrorMessage("Auction product can only be updated if there are no bids.");
            return;
        }
    
        // ako je sve ok:
        setErrorMessage("");
        setMode("EDIT");
    };
    
    
    
    
    const getCurrentPrice = () => {
        if (product.saleType === "auction" && product.offers?.length > 0) {
            return Math.max(...product.offers.map((o) => o.price));
        }
        return product.price;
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
                                    mode === "EDIT" ? setMode("VIEW") : checkUpdateAllowed()
                                }
                            >
                                {mode === "EDIT" ? "Cancel" : "Update"}
                            </button>

                            <button className="Delete" onClick={handleDelete}>
                                Delete
                            </button>

                            {canEndAuction && (
                                <button
                                    className="EndAuction"
                                    onClick={handleEndAuction}
                                >
                                    End auction
                                </button>
                            )}
                        </>
                    )}
            </div>
            {errorMessage && (<div style={{ color: "red", marginTop: "10px" }}> ❌ {errorMessage}
            </div>
        )}


            {mode === "VIEW" ? (
                <div className="product-details">
                    <h2>{product.name}</h2>
                    {product.images && product.images.length > 0 && (
                        <div className="product-images">
                            {product.images.map((img, index) => (
                                <img
                                    key={index}
                                    src={`http://localhost:5000${img}`}
                                    alt={`${product.name} - ${index + 1}`}
                                    className="product-image"
                                />
                            ))}
                        </div>
                    )}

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
                        <strong>Sale Type:</strong> {product.saleType}
                    </p>


                    {loggedUser?.role === "Kupac" && product.status === "Obrada" && product.buyerId === loggedUser.id && (
                        <button onClick={handleCancel}>Cancel Purchase</button>
                    )}

                    {loggedUser?.role === "Kupac" && product.status === "InProgress" && (
                    <>
                        {product.saleType === "fixedPrice" && <button onClick={handleBuy}>Buy Now</button>}
                        {product.saleType === "auction" && (
                        <div>
                            <p><strong>Current highest bid:</strong> {getCurrentPrice()} RSD</p>
                            <input
                            type="number"
                            placeholder="Place your bid"
                            value={offerPrice}
                            onChange={(e) => setOfferPrice(e.target.value)}
                            />
                            <button onClick={handleOffer}>Place Bid</button>
                        </div>
                        )}
                    </>
                    )}

                    {product.status === "Odobreno" && <p style={{ color: "green" }}>✅ Purchase approved!</p>}
                    {product.status === "Odbijeno" && (
                        <p style={{ color: "red" }}>
                            Purchase rejected. Reason: {product.rejectionReason}
                        </p>
                    )}

                    {isSeller && product.status === "Obrada" && (
                        <div className="seller-actions">
                            <button onClick={handleApprovePurchase}>Approve sale</button>
                            {!showRejectInput && (
                                <button onClick={() => setShowRejectInput(true)}>Reject sale</button>
                            )}
                            {showRejectInput && (
                                <div>
                                    <input
                                        type="text"
                                        placeholder="Unesite razlog odbijanja"
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                    />
                                    <button onClick={handleRejectPurchase}>Submit</button>
                                </div>
                            )}
                        </div>
                    )}

                    
                    <div className="profile-links">
                        {product.seller && (
                            <p>
                            <button
                                className="ProfileButton"
                                onClick={() => navigate(`/users/profile/${product.seller.id}`)}
                            >
                                👤 Seller bee
                            </button>
                            </p>
                        )}
                    </div>
                    <div className="profile-links">
                    {product.saleType === "auction" && product.status === "InProgress" && (
                        <div className="highest-bidder-section">
                            {product.offers && product.offers.length > 0 ? (
                                <button
                                    className="ProfileButton"
                                    onClick={() => {
                                        const highestOffer = product.offers.reduce((max, o) =>
                                            o.price > max.price ? o : max
                                        );
                                        navigate(`/users/profile/${highestOffer.userId}`);
                                    }}
                                >
                                    🏆 Top buzz
                                </button>
                            ) : (
                                <p></p>
                            )}
                        </div>
                    )}
                    </div>

                    <div className="profile-links">
                        {product.status !== "InProgress" && product.buyerId && (
                            <p>
                            <button
                                className="ProfileButton"
                                onClick={() => navigate(`/users/profile/${product.buyerId}`)}
                            >
                                🧾 Buyer bee
                            </button>
                            </p>
                        )}
                    </div>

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
