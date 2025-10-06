import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./suspiciousUsersPage.css";

export default function SuspiciousUsers() {
    const [suspiciousUsers, setSuspiciousUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [blockReason, setBlockReason] = useState("");
    const navigate = useNavigate();
    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));

    useEffect(() => {
        if (!loggedUser || loggedUser.role !== "Admin") {
            alert("Samo administratori mogu pristupiti ovoj stranici");
            navigate("/products");
            return;
        }

        fetchSuspiciousUsers();
    }, []);

    const fetchSuspiciousUsers = async () => {
        try {
            const response = await axios.get("http://localhost:5000/suspicious-users", {
                headers: { "user-id": loggedUser.id }
            });
            setSuspiciousUsers(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Greška pri učitavanju:", error);
            setLoading(false);
        }
    };

    const handleBlockUser = async (userId) => {
        if (!blockReason.trim()) {
            alert("Molimo unesite razlog blokiranja");
            return;
        }

        if (!window.confirm("Da li ste sigurni da želite da blokirate ovog korisnika?")) {
            return;
        }

        try {
            await axios.post(
                `http://localhost:5000/suspicious-users/${userId}/block`,
                { reason: blockReason },
                { headers: { "user-id": loggedUser.id } }
            );
            alert("Korisnik uspešno blokiran");
            setSelectedUser(null);
            setBlockReason("");
            fetchSuspiciousUsers();
        } catch (error) {
            alert("Greška: " + (error.response?.data?.message || "Nepoznata greška"));
        }
    };

    if (loading) return <div className="loading">Učitavanje...</div>;

    return (
        <div className="suspicious-users-container">
            <h1>Suspicious users</h1>
            <p className="info-text">
                Users who canceled more than 5 purchases in the last 30 days.
            </p>

            {suspiciousUsers.length === 0 ? (
                <div className="no-data">
                    <p>No suspicious users 🎉</p>
                </div>
            ) : (
                <div className="users-list">
                    {suspiciousUsers.map(user => (
                        <div key={user.id} className="user-card">
                            <div className="user-header">
                                <h3>{user.username}</h3>
                                <span className="badge">{user.cancellationCount} cancellations</span>
                            </div>
                            
                            <div className="user-info">
                                <p>
                                    <span className="label">Name:</span>
                                    <span className="value">{user.name} {user.surname}</span>
                                </p>
                                <p>
                                    <span className="label">Email:</span>
                                    <span className="value">{user.email}</span>
                                </p>
                            </div>

                            <details className="cancellations-details">
                                <summary>Show cancellations({user.cancellations.length})</summary>
                                <ul className="cancellations-list">
                                    {user.cancellations.map(c => (
                                        <li key={c.id}>
                                            <span className="product-name">{c.productName}</span>
                                            <span className="date">{c.date}</span>
                                        </li>
                                    ))}
                                </ul>
                            </details>

                            {selectedUser === user.id ? (
                                <div className="block-section">
                                    <textarea
                                        placeholder="Blocking reason…"
                                        value={blockReason}
                                        onChange={(e) => setBlockReason(e.target.value)}
                                        rows={3}
                                    />
                                    <div className="block-actions">
                                        <button 
                                            className="btn-cancel"
                                            onClick={() => {
                                                setSelectedUser(null);
                                                setBlockReason("");
                                            }}
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            className="btn-block"
                                            onClick={() => handleBlockUser(user.id)}
                                        >
                                            Block user
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button 
                                    className="btn-block-user"
                                    onClick={() => setSelectedUser(user.id)}
                                >
                                    Block User
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}