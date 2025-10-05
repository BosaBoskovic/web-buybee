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

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportingSeller, setReportingSeller] = useState(null);
  const [reportingSellerProduct, setReportingSellerProduct] = useState(null);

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
      }, {
        headers: { "user-id": loggedUser.id }
      })
      .then((res) => {
        alert("Ocena uspešno poslata! 🐝");
  
        const newRating = {
          grade: rating,
          comment,
          user: { id: loggedUser.id, username: loggedUser.username },
          productId: selectedProduct.id
        };
  
        // Ažuriraj lokalno stanje
        setPurchases((prev) =>
          prev.map((p) =>
            p.id === selectedProduct.id
              ? {
                  ...p,
                  reviewedByCustomer: true,
                  seller: {
                    ...p.seller,
                    reviews: [...(p.seller.reviews || []), newRating],
                  },
                }
              : p
          )
        );
  
        setSelectedProduct(null);
        setComment("");
        setRating(5);
      })
      .catch((err) => console.error("Greška pri ocenjivanju:", err));
  };

  const handleSubmitReport = () => {
    if (!reportReason.trim()) {
      alert("Molimo unesite razlog prijave.");
      return;
    }

    axios
      .post(
        "http://localhost:5000/reports",
        {
          reportedUserId: reportingSeller.id,
          productId: reportingSellerProduct.id,
          reason: reportReason
        },
        {
          headers: { "user-id": loggedUser.id }
        }
      )
      .then((res) => {
        alert("Prijava uspešno podneta!");
        setPurchases((prev) =>
          prev.map((p) =>
            p.seller.id === reportingSeller.id ? { ...p, reported: true } : p
          )
        );
        setReportModalOpen(false);
        setReportReason("");
        setReportingSeller(null);
      })
      .catch((err) => {
        alert(err.response?.data?.message || "Greška pri podnošenju prijave.");
      });
  };

  if (loading) return <p>Učitavanje...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div className="my-purchases">
      <h1>My Honey Deals</h1>

      {purchases.length === 0 ? (
        <p>Nema kupljenih proizvoda.</p>
      ) : (
        purchases.map((p) => {
          const existingRating = p.seller?.reviews?.find(
            (r) => r.user?.id === loggedUser.id && r.productId === p.id
          );

          return (
            <div key={p.id} className="section-wrapper">
              <div className="card purchase-card">
                <div className="purchase-details">
                  <h2>{p.name}</h2>
                  <p><strong>Price:</strong> {p.price} RSD</p>
                  <p><strong>Status:</strong> {p.status}</p>
                  <p><strong>Seller:</strong> {p.seller.username}</p>
                </div>

                <div className="action-buttons">
                  {/* Ako je prodat i nije ocenjen → prikaži dugme */}
                  {p.status === "Sold" && !existingRating ? (
                    <button
                      className="rate-btn"
                      onClick={() => {
                        console.log("Kliknut Rate button za proizvod:", p);
                        console.log("Existing rating:", existingRating);
                        setSelectedProduct(p);
                      }}
                    >
                      Rate seller
                    </button>
                  ) : p.status === "Sold" && existingRating ? (
                    // Ako je već ocenjen → prikaži ocenu
                    <div className="rated-info">
                      <span className="star-display">⭐</span>
                      <strong>Rated:</strong> {existingRating.grade}/5
                    </div>
                  ) : null}

                  {p.status === "Sold" && !p.reported && (
                    <button
                      className="report-btn"
                      onClick={() => {
                        setReportingSeller(p.seller);
                        setReportingSellerProduct(p);
                        setReportModalOpen(true);
                      }}
                    >
                      Report Seller
                    </button>
                  )}
                  {p.status === "Sold" && p.reported && (
                    <p className="reported-label">⚠️ Reported</p>
                  )}
                </div>
              </div>
            </div>
          );
        })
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
              <button onClick={handleSubmitRating} className="submit-rating">
                Pošalji ocenu
              </button>
              <button onClick={() => setSelectedProduct(null)} className="cancel-rating">
                Otkaži
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal za prijavu */}
      {reportModalOpen && reportingSeller && (
        <div className="modal">
          <div className="modal-content">
            <h2>Prijavi prodavca: {reportingSeller.username}</h2>

            <textarea
              placeholder="Unesite razlog prijave..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="rating-comment"
              rows="6"
            />

            <div className="rating-buttons">
              <button onClick={handleSubmitReport} className="submit-rating">
                Podnesi prijavu
              </button>
              <button 
                onClick={() => {
                  setReportModalOpen(false);
                  setReportReason("");
                  setReportingSeller(null);
                }} 
                className="cancel-rating"
              >
                Otkaži
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}