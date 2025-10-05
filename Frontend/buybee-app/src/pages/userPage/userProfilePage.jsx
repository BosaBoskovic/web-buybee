import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // ➕ dodaj useNavigate
import axios from "axios";
import "./UserProfilePage.css";

export default function UserProfilePage() {
    const { id } = useParams();
    const navigate = useNavigate(); // ➕ koristi navigate
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reviews, setReviews] = useState([]);

    // ➕ loggedUser definisan ovde, dostupan svuda
    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));

    useEffect(() => {
        const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
        
        if (!loggedUser) return;
    
        axios
            .get(`http://localhost:5000/users/${id}/reviews-overview`)
            .then((res) => {
                setReviews(res.data.reviews || []);
            })
            .catch((err) => console.error("Greška pri učitavanju recenzija:", err));
    }, [id]); // ← samo id
    
    useEffect(() => {
        const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
        
        if (!loggedUser) {
            setError("Morate biti ulogovani da biste videli profil.");
            setLoading(false);
            return;
        }
    
        axios
            .get(`http://localhost:5000/users/${id}`, {
                headers: {
                    "user-id": loggedUser.id,
                },
            })
            .then((res) => {
                setProfile(res.data);
                setLoading(false);
            })
            .catch((err) => {
                setError(
                    err.response?.data?.message ||
                        "Greška pri učitavanju profila"
                );
                setLoading(false);
            });
    }, [id]); // ← samo id

    if (loading) return <p>Učitavanje...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    // Sve su recenzije koje je korisnik dobio
    const receivedReviews = reviews;

    return (
        <div className="user-profile">
    
    <div className="section-wrapper">
        <div className="card basic-info">
            {profile.profilePicture && (
                <img src={`http://localhost:5000${profile.profilePicture}`} alt="Profile" className="profile-image" />
            )}
            <h1>{profile.username}</h1>
            <p><strong>Name:</strong> {profile.name} {profile.surname}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Phone:</strong> {profile.phone}</p>
            <p><strong>Description:</strong> {profile.description}</p>
            <p><strong>Average grade:</strong> {profile.averageGrade || "Nema ocena"}</p>
        </div>
    </div>

    <div className="section-wrapper">
        <div className="card user-products">
            <h2>Products</h2>
            {profile.products.length === 0 ? <p>No products</p> : (
                <ul>
                    {profile.products.map((p) => (
                        <li key={p.id}>{p.name} - {p.price} RSD</li>
                    ))}
                </ul>
            )}
        </div>
    </div>

    <div className="section-wrapper">
        <div className="card user-reviews">
            <h2>💬 Reviews I received from sellers</h2>

            {receivedReviews.length === 0 ? (
                <p>No reviews.</p>
            ) : (
                <ul>
                    {receivedReviews.map((r, index) => (
                        <li key={`received-${index}`} className="review-item">
                            <strong>{r.reviewerName}</strong> ➜ <em>Ja</em>
                            <div className="review-details">
                                <span className="review-grade">⭐ Grade: {r.grade}/5</span>
                                <span className="review-date">   📅 {r.date}</span>
                            </div>
                            <p className="review-comment">{r.comment}</p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    </div>



    {loggedUser?.id === profile.id && (
        <div style={{ marginTop: "20px", textAlign: "center" }}>
            <button
                onClick={() => navigate(`/users/update/${profile.id}`)}
                className="update-btn"
            >
                🐝 Sweeten Your Profile
            </button>
        </div>
    )}

</div>

    
    );
}
