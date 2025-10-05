import { useEffect, useState } from "react";
import axios from "axios";
import "./mySalesPage.css";

export default function MySalesPage() {
  const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
  const [sales, setSales] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [comment, setComment] = useState("");

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportingBuyer, setReportingBuyer] = useState(null);
  const [reportingBuyerProduct, setReportingBuyerProduct] = useState(null);

  useEffect(() => {
    if (!loggedUser) return;
    axios
      .get(`http://localhost:5000/products/sales/${loggedUser.id}`)
      .then((res) => setSales(res.data))
      .catch((err) => console.error("Greška:", err));
  }, [loggedUser.id]);

  const handleSubmitRating = async () => {
    if (!selectedProduct) return;

    try {
      await axios.post(
        `http://localhost:5000/users/${selectedProduct.buyer.id}/rate-buyer`,
        {
          grade: rating,
          comment,
          sellerId: loggedUser.id,
          productId: selectedProduct.id,
        }
      );

      alert("🐝 Buyer successfully rated!");

      setSales((prev) =>
        prev.map((p) =>
          p.id === selectedProduct.id
            ? { ...p, ratedBySeller: true, sellerRating: rating }
            : p
        )
      );

      setSelectedProduct(null);
      setRating(0);
      setComment("");
    } catch (err) {
      console.error("Greška pri ocenjivanju kupca:", err);
    }
  };

  const handleSubmitReport = async () => {
    if (!reportReason.trim()) {
      alert("Unesite razlog prijave.");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/reports",
        {
          reportedUserId: reportingBuyer.id,
          reason: reportReason,
          productId: reportingBuyerProduct.id,
        },
        {
          headers: { "user-id": loggedUser.id },
        }
      );

      alert("🐝 Report successfully submitted!");
      
      setSales(prev =>
        prev.map(p =>
          p.id === reportingBuyerProduct.id ? { ...p, reported: true } : p
        )
      );
      
      setReportModalOpen(false);
      setReportReason("");
      setReportingBuyer(null);
      setReportingBuyerProduct(null);
    } catch (err) {
      console.error("Greška pri slanju prijave:", err);
      alert("Došlo je do greške pri slanju prijave.");
    }
  };

  return (
    <div className="my-sales">
      <h1>My Bee Sales</h1>

      {sales.length === 0 ? (
        <p>No sold products yet.</p>
      ) : (
        sales.map((p) => (
          <div key={p.id} className="section-wrapper">
            <div className="card sale-card">
              <div className="sale-details">
                <h2>{p.name}</h2>
                <p>
                  <strong>Price:</strong> {p.price} RSD
                </p>
                <p>
                  <strong>Buyer:</strong> {p.buyer?.username || "Unknown"}
                </p>
              </div>

              {p.status === "Sold" && (
                <div className="actions">
                  {/* Ocenjivanje kupca */}
                  {!p.buyer?.reviews?.some(r => r.productId === p.id) ? (
                    <button
                      className="rate-btn"
                      onClick={() => setSelectedProduct(p)}
                    >
                      Rate buyer
                    </button>
                  ) : (
                    <div className="rated-info">
                      <span className="star-display">
                        ⭐Rated: {p.buyer.reviews.find(r => r.productId === p.id).grade} / 5
                      </span>
                    </div>
                  )}

                  {/* Reportovanje kupca */}
                  {p.reported ? (
                    <span className="reported-flag">⚠️ Reported</span>
                  ) : (
                    <button
                      className="report-btn"
                      onClick={() => {
                        setReportingBuyer(p.buyer);
                        setReportingBuyerProduct(p);
                        setReportModalOpen(true);
                      }}
                    >
                      Report buyer
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))
      )}

      {/* Modal za ocenjivanje */}
      {selectedProduct && (
        <div className="modal">
          <div className="modal-content">
            <h2>Rate buyer: {selectedProduct.buyer.username}</h2>

            <div className="rating-row">
              <label>Rating:</label>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`star ${
                      star <= (hoveredStar || rating) ? "filled" : ""
                    }`}
                    onMouseEnter={() => setHoveredStar(star)}
                    onMouseLeave={() => setHoveredStar(0)}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            <textarea
              placeholder="Leave a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="rating-comment"
            />

            <div className="rating-buttons">
              <button onClick={handleSubmitRating} className="submit-rating">
                Submit rating
              </button>
              <button
                onClick={() => setSelectedProduct(null)}
                className="cancel-rating"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal za reportovanje */}
      {reportModalOpen && reportingBuyer && (
        <div className="modal">
          <div className="modal-content">
            <h2>Report buyer: {reportingBuyer.username}</h2>

            <textarea
              placeholder="Enter reason for report..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="report-textarea"
            />

            <div className="modal-buttons">
              <button onClick={handleSubmitReport} className="submit-report">
                Submit report
              </button>
              <button
                onClick={() => setReportModalOpen(false)}
                className="cancel-report"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}