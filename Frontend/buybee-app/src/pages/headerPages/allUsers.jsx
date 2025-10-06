import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { MdBlock, MdPerson } from "react-icons/md";
import "./AllUsers.css";

export default function AllUsers({ user }) {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "Admin") {
      navigate("/products");
      return;
    }
    fetchUsers();
  }, [user, navigate]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:5000/users/all", {
        headers: { "user-id": user.id }
      });
      
      // Filtriraj samo aktivne korisnike koji nisu admini
      const activeUsers = response.data.filter(u => 
        !u.blocked && u.role !== "Admin"
      );
      
      setUsers(activeUsers);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching users:", error);
      alert("Greška pri učitavanju korisnika.");
      setLoading(false);
    }
  };

  const handleBlockUser = async (userId) => {
    const confirmMsg = "Da li ste sigurni da želite da blokirate ovog korisnika?";
    
    if (!window.confirm(confirmMsg)) return;

    try {
      await axios.patch(
        `http://localhost:5000/users/${userId}/block`,
        { block: true },
        { headers: { "user-id": user.id } }
      );
      
      // Ukloni korisnika iz liste
      setUsers(users.filter(u => u.id !== userId));
      
      alert("Korisnik uspešno blokiran.");
    } catch (error) {
      console.error("Error blocking user:", error);
      alert("Greška pri blokiranju korisnika.");
    }
  };

  if (loading) {
    return <div className="all-users"><p>Učitavanje...</p></div>;
  }

  return (
    <div className="all-users">
      <h1>Aktivni korisnici ({users.length})</h1>

      {users.length === 0 ? (
        <p className="no-users">Nema aktivnih korisnika.</p>
      ) : (
        <div className="users-list">
          {users.map(u => (
            <div key={u.id} className="user-card">
              <div className="user-info">
                
                <div className="user-details">
                  <h3>{u.name} {u.surname}</h3>
                  <p className="username">@{u.username}</p>
                  <p className="user-meta">
                    <span>{u.email}</span> • <span>{u.phone}</span>
                  </p>
                  <p className="user-role">Uloga: <strong>{u.role}</strong></p>
                  {u.averageGrade > 0 && (
                    <p className="user-rating">
                      Prosečna ocena: <strong>{u.averageGrade.toFixed(2)} ⭐</strong>
                    </p>
                  )}
                </div>
              </div>
              
              <div className="user-actions">
                <button 
                  className="view-profile-btn"
                  onClick={() => navigate(`/users/profile/${u.id}`)}
                >
                  Pogledaj profil
                </button>
                <button 
                  className="block-btn"
                  onClick={() => handleBlockUser(u.id)}
                >
                  <MdBlock size={18} />
                  Blokiraj
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}