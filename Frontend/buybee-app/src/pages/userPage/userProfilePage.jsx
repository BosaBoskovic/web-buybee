import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./UserProfilePage.css";

export default function UserProfilePage() {
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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
    }, [id]);

    if (loading) return <p>Učitavanje...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div className="user-profile">
            <h1>Profil korisnika: {profile.username}</h1>
            <div className="basic-info">
                <img
                    src={profile.profilePicture || "/default-profile.png"}
                    alt="Profile"
                    width={150}
                />
                <p>
                    <strong>Ime:</strong> {profile.name} {profile.surname}
                </p>
                <p>
                    <strong>Email:</strong> {profile.email}
                </p>
                <p>
                    <strong>Telefon:</strong> {profile.phone}
                </p>
                <p>
                    <strong>Opis:</strong> {profile.description}
                </p>
                <p>
                    <strong>Prosečna ocena:</strong>{" "}
                    {profile.averageGrade || "Nema ocena"}
                </p>
            </div>

            <div className="user-products">
                <h2>Proizvodi</h2>
                {profile.products.length === 0 ? (
                    <p>Nema proizvoda</p>
                ) : (
                    <ul>
                        {profile.products.map((p) => (
                            <li key={p.id}>
                                {p.name} - {p.price} RSD
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="user-reviews">
                <h2>Recenzije</h2>
                {profile.reviews.length === 0 ? (
                    <p>Nema recenzija</p>
                ) : (
                    <ul>
                        {profile.reviews.map((r, index) => (
                            <li key={index}>
                                <strong>{r.reviewerName}</strong>: {r.comment}{" "}
                                (Ocena: {r.grade})
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
