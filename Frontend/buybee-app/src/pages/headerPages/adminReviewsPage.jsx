import { useEffect, useState } from "react";
import axios from "axios";
import "./adminReviewsPage.css";

export default function AdminReviewsPage() {
  const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editGrade, setEditGrade] = useState(5);
  const [editComment, setEditComment] = useState("");

  useEffect(() => {
    if (!loggedUser || loggedUser.role !== "Admin") {
      alert("Access denied. Admins only.");
      return;
    }

    axios
      .get("http://localhost:5000/users/admin/all-reviews", {
        headers: { "user-id": loggedUser.id },
      })
      .then((res) => {
        setReviews(res.data.reviews);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading reviews:", err);
        setLoading(false);
      });
  }, [loggedUser]);

  const handleEditReview = (review) => {
    setSelectedReview(review);
    setEditGrade(review.grade);
    setEditComment(review.comment || "");
    setEditMode(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedReview) return;

    try {
      await axios.put(
        `http://localhost:5000/users/admin/${selectedReview.reviewedUser.id}/reviews/${selectedReview.id}`,
        {
          grade: editGrade,
          comment: editComment,
        },
        { headers: { "user-id": loggedUser.id } }
      );

      alert("Review updated successfully!");

      setReviews((prev) =>
        prev.map((r) =>
          r.id === selectedReview.id && r.reviewedUser.id === selectedReview.reviewedUser.id
            ? { ...r, grade: editGrade, comment: editComment }
            : r
        )
      );

      setSelectedReview(null);
      setEditMode(false);
    } catch (err) {
      console.error("Error updating review:", err);
      alert(err.response?.data?.message || "Failed to update review.");
    }
  };

  const handleDeleteReview = async (review) => {
    if (!window.confirm(`Delete review from ${review.user.username}?`)) return;

    try {
      await axios.delete(
        `http://localhost:5000/users/admin/${review.reviewedUser.id}/reviews/${review.id}`,
        { headers: { "user-id": loggedUser.id } }
      );

      alert("Review deleted successfully!");

      setReviews((prev) => prev.filter((r) => !(r.id === review.id && r.reviewedUser.id === review.reviewedUser.id)));
    } catch (err) {
      console.error("Error deleting review:", err);
      alert(err.response?.data?.message || "Failed to delete review.");
    }
  };

  if (loading) return <p>Loading reviews...</p>;

  return (
    <div className="admin-reviews">
      <h1>Admin - Manage Reviews</h1>

      {reviews.length === 0 ? (
        <p>No reviews found.</p>
      ) : (
        <div className="reviews-grid">
          {reviews.map((review) => (
            <div key={`${review.reviewedUser.id}-${review.id}`} className="review-card">
              <div className="review-header">
                <span className="review-stars">{"⭐".repeat(review.grade)}</span>
                <span className="review-date">{review.date}</span>
              </div>

              <div className="review-body">
                <p>
                  <strong>Reviewer:</strong> {review.user.username}
                </p>
                <p>
                  <strong>Reviewed User:</strong> {review.reviewedUser.username} (
                  {review.reviewedUser.role})
                </p>
                <p>
                  <strong>Grade:</strong> {review.grade}/5
                </p>
                <p>
                  <strong>Comment:</strong>{" "}
                  {review.comment || <em>No comment</em>}
                </p>
                <p>
                  <strong>Product ID:</strong> {review.productId}
                </p>
              </div>

              <div className="review-actions">
                <button
                  className="edit-btn"
                  onClick={() => handleEditReview(review)}
                >
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDeleteReview(review)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal za izmenu recenzije */}
      {editMode && selectedReview && (
        <div className="modal">
          <div className="modal-content">
            <h2>Edit Review</h2>
            <p>
              <strong>Reviewer:</strong> {selectedReview.user.username}
            </p>
            <p>
              <strong>Reviewed:</strong> {selectedReview.reviewedUser.username}
            </p>

            <div className="edit-field">
              <label>Grade (1-5):</label>
              <input
                type="number"
                min="1"
                max="5"
                value={editGrade}
                onChange={(e) => setEditGrade(Number(e.target.value))}
                className="grade-input"
              />
            </div>

            <div className="edit-field">
              <label>Comment:</label>
              <textarea
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
                className="comment-textarea"
                rows="4"
              />
            </div>

            <div className="modal-buttons">
              <button onClick={handleSaveEdit} className="save-btn">
                Save Changes
              </button>
              <button
                onClick={() => {
                  setSelectedReview(null);
                  setEditMode(false);
                }}
                className="cancel-btn"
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