import { useState } from "react";
import axios from "axios";
import UserForm from "./components/userForm";
import { useNavigate } from "react-router-dom";

export default function UsersPage({ setUser }) {
    const [mode, setMode] = useState("LOGIN"); // ili "REGISTER"
    const [user, setUserForm] = useState({
        name: "",
        surname: "",
        username: "",
        email: "",
        phone: "",
        password: "",
        role: "Kupac",
    });

    const navigate = useNavigate();

    const handleSubmit = () => {
        if (mode === "REGISTER") {
            axios
                .post("http://localhost:5000/users/register", user)
                .then((response) => {
                    alert("Registracija uspešna!");
                    // Ako želiš da odmah loginuje korisnika:
                    localStorage.setItem("loggedUser", JSON.stringify(response.data.user));
                    setUser(response.data.user);
                    navigate("/products");

                    // Ako želiš samo da prebaci na login formu, onda samo:
                    // setMode("LOGIN");
                })
                .catch((err) => {
                    alert(err.response?.data?.message || "Greška prilikom registracije");
                });
        } else if (mode === "LOGIN") {
            axios
                .post("http://localhost:5000/users/login", {
                    username: user.username,
                    password: user.password,
                })
                .then((response) => {
                    alert("Prijava uspešna!");
                    console.log("Ulogovani korisnik:", response.data.user);

                    localStorage.setItem("loggedUser", JSON.stringify(response.data.user));
                    setUser(response.data.user);   // 🔑 odmah ažurira App.jsx state
                    navigate("/products");
                })
                .catch((err) => {
                    alert(err.response?.data?.message || "Greška prilikom prijave");
                });
        }
    };

    return (
        <div id="users-page">
            <h1>{mode === "REGISTER" ? "Registracija" : "Prijava"}</h1>
            <UserForm
                mode={mode}
                user={user}
                setUser={setUserForm}
                handleSubmit={handleSubmit}
            />
            <div className="switch-mode">
                {mode === "REGISTER" ? (
                    <p>
                        Već imate nalog?{" "}
                        <button onClick={() => setMode("LOGIN")}>
                            Prijavite se
                        </button>
                    </p>
                ) : (
                    <p>
                        Nemate nalog?{" "}
                        <button onClick={() => setMode("REGISTER")}>
                            Registrujte se
                        </button>
                    </p>
                )}
            </div>
        </div>
    );
}
