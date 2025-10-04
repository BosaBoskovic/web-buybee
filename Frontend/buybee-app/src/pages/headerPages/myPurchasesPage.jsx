import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./myPurchasesPage.css";

export default function MyPurchasesPage() {
  const { id } = useParams(); // id kupca
  const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (!loggedUser) {
      setError("Morate biti ulogovani da biste videli kupovine.");
      setLoading(false);
      return;
    }

    axios
      .get(`http://localhost:5000/products/purchases/${loggedUser.id}`)
      .then((res) => {
        setPurchases(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError("Greška pri učitavanju kupovina");
        setLoading(false);
      });
  }, [id, loggedUser]);

  const handleSubmitRating = () => {
    if (!selectedProduct) return;

    axios
      .post(`http://localhost:5000/users/${selectedProduct.seller.id}/rate`, {
        grade: rating,
        comment,
        customerId: loggedUser.id,
        productId: selectedProduct.id
      })
      .then(() => {
        alert("Ocena uspešno poslata! 🐝");
        setPurchases((prev) =>
          prev.map((p) =>
            p.id === selectedProduct.id
              ? { ...p, reviewedByCustomer: true }
              : p
          )
        );
        setSelectedProduct(null);
        setComment("");
        setRating(5);
      })
      .catch((err) => console.error("Greška pri ocenjivanju:", err));
  };

  if (loading) return <p>Učitavanje...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div className="my-purchases">
      <h1>🐝 Moje kupovine</h1>

      {purchases.length === 0 ? (
        <p>Nema kupljenih proizvoda.</p>
      ) : (
        purchases.map((p) => (
            <div key={p.id} className="section-wrapper">
            <div className="card purchase-card">
              <div className="purchase-details">
                <h2>{p.name}</h2>
                <p><strong>Cena:</strong> {p.price} RSD</p>
                <p><strong>Status:</strong> {p.status}</p>
                <p><strong>Prodavac:</strong> {p.seller.username}</p>
              </div>
          
              {p.status === "Sold" && !p.reviewedByCustomer && (
                <button
                  className="rate-btn"
                  onClick={() => setSelectedProduct(p)}
                >
                  Rate seller
                </button>
              )}
            </div>
          </div>
          
        ))
      )}

      {/* Modal za ocenjivanje */}
      {selectedProduct && (
      <div className="modal">
        <div className="modal-content">
          <h2>Oceni prodavca: {selectedProduct.seller.username}</h2>

            <div className="rating-row">
            <label>Ocena:</label>
            <div className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`star ${star <= rating ? "filled" : ""}`}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>

          </div>

          <textarea
            placeholder="Dodaj komentar..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="rating-comment"
          />

          <div className="rating-buttons">
            <button onClick={handleSubmitRating} className="submit-rating">Pošalji ocenu</button>
            <button onClick={() => setSelectedProduct(null)} className="cancel-rating">Otkaži</button>
          </div>
        </div>
      </div>
    )}

    </div>
  );
}
