import { useState, useEffect } from "react";
import axios from "axios";

export default function UpdateProfilePage() {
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

    const [message, setMessage] = useState("");

    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
    const userId = loggedUser?.id;


    useEffect(() => {
        // Dohvati trenutno stanje korisnika
        axios
            .get(`http://localhost:5000/users/${userId}`, {
                headers: { "user-id": userId },
            })
            .then((res) => setUser(res.data))
            .catch((err) => console.error(err));
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();

        axios
            .put(`http://localhost:5000/users/${userId}`, user, {
                headers: { "user-id": userId },
            })
            .then((res) => setMessage(res.data.message))
            .catch((err) => setMessage(err.response?.data?.message));
    };

    const updateField = (field, value) => {
        setUser({ ...user, [field]: value });
    };

    return (
        <div className="update-profile-page">
            <h1>Ažuriranje profila</h1>
            {message && <p>{message}</p>}
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Ime"
                    value={user.name}
                    onChange={(e) => updateField("name", e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Prezime"
                    value={user.surname}
                    onChange={(e) => updateField("surname", e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Korisničko ime"
                    value={user.username}
                    onChange={(e) => updateField("username", e.target.value)}
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={user.email}
                    onChange={(e) => updateField("email", e.target.value)}
                />
                <input
                    type="tel"
                    placeholder="Telefon"
                    value={user.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                />
                <input
                    type="date"
                    placeholder="Datum rođenja"
                    value={user.birthDate || ""}
                    onChange={(e) => updateField("birthDate", e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Opis"
                    value={user.description}
                    onChange={(e) => updateField("description", e.target.value)}
                />
                <input
                    type="password"
                    placeholder="Nova lozinka"
                    value={user.password}
                    onChange={(e) => updateField("password", e.target.value)}
                />
                <input
                    type="password"
                    placeholder="Trenutna lozinka"
                    value={user.currentPassword}
                    onChange={(e) =>
                        updateField("currentPassword", e.target.value)
                    }
                />
                <button type="submit">Ažuriraj profil</button>
            </form>
        </div>
    );
}
