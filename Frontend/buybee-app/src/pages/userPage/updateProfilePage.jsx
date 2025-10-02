import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./UpdateProfilePage.css";

export default function UpdateProfilePage() {
    const { id } = useParams();

    const [message, setMessage] = useState("");

    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
    const userId = id || loggedUser?.id; 
    
    const navigate = useNavigate();

    const [user, setUser] = useState({
        name: "",
        surname: "",
        username: "",
        email: "",
        phone: "",
        password: "",
        currentPassword: "",
        birthDate: "",
        profilePicture: "",
        description: "",
    });
    

    useEffect(() => {
        // Dohvati trenutno stanje korisnika
        axios
            .get(`http://localhost:5000/users/${userId}`, {
                headers: { "user-id": userId },
            })
            .then((res) => setUser(res.data))
            .catch((err) => console.error(err));
    }, [userId]);

    const handleSubmit = (e) => {
        e.preventDefault();

        axios
            .put(`http://localhost:5000/users/${userId}`, user, {
                headers: { "user-id": userId },
            })
            .then((res) => {
                setMessage(res.data.message);
                setTimeout(() => {
                    navigate(`/users/profile/${userId}`);
                }, 1500);
            })
            .catch((err) => setMessage(err.response?.data?.message));
    };

    const updateField = (field, value) => {
        setUser({ ...user, [field]: value });
    };

    return (
        <div className="update-profile-page">
  <form className="user-form" onSubmit={handleSubmit}>
    <h1 className="form-title">🐝 Buzz Your Profile</h1>

    {message && <p className="error-msg">{message}</p>}

    <div className="input-group">
      <div className="input-wrapper">
        <input
          type="text"
          placeholder="Ime"
          value={user.name}
          onChange={(e) => updateField("name", e.target.value)}
          className="input-field"
        />
      </div>
      <div className="input-wrapper">
        <input
          type="text"
          placeholder="Prezime"
          value={user.surname}
          onChange={(e) => updateField("surname", e.target.value)}
          className="input-field"
        />
      </div>
    </div>

    {/* Korisničko ime i email */}
    <div className="input-group">
      <div className="input-wrapper">
        <input
          type="text"
          placeholder="Korisničko ime"
          value={user.username}
          onChange={(e) => updateField("username", e.target.value)}
          className="input-field"
        />
      </div>
      <div className="input-wrapper">
        <input
          type="email"
          placeholder="Email"
          value={user.email}
          onChange={(e) => updateField("email", e.target.value)}
          className="input-field"
        />
      </div>
    </div>

    {/* Telefon i datum rođenja */}
    <div className="input-group">
      <div className="input-wrapper">
        <input
          type="tel"
          placeholder="Telefon"
          value={user.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          className="input-field"
        />
      </div>
      <div className="input-wrapper">
        <input
          type="date"
          placeholder="Datum rođenja"
          value={user.birthDate || ""}
          onChange={(e) => updateField("birthDate", e.target.value)}
          className="input-field"
        />
      </div>
    </div>

    {/* Opis */}
    <div className="input-wrapper">
      <input
        type="text"
        placeholder="Opis"
        value={user.description}
        onChange={(e) => updateField("description", e.target.value)}
        className="input-field"
      />
    </div>

    {/* Lozinke */}
    <div className="input-group">
      <div className="input-wrapper">
        <input
          type="password"
          placeholder="New password"
          value={user.password}
          onChange={(e) => updateField("password", e.target.value)}
          className="input-field"
        />
      </div>
      <div className="input-wrapper">
        <input
          type="password"
          placeholder="Current password"
          value={user.currentPassword}
          onChange={(e) => updateField("currentPassword", e.target.value)}
          className="input-field"
        />
      </div>
    </div>

    <button type="submit" className="submit-btn">
      ✨ Confirm
    </button>
  </form>
</div>


    );
}
