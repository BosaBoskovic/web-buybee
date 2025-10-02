import { useState } from "react";
import axios from "axios";
import UserForm from "./components/userForm";
import { useNavigate } from "react-router-dom";
import "./userPage.css";

export default function UsersPage({ setUser }) {
    const [mode, setMode] = useState("LOGIN");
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
                    localStorage.setItem("loggedUser", JSON.stringify(response.data.user));
                    setUser(response.data.user);
                    navigate("/products");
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
                    localStorage.setItem("loggedUser", JSON.stringify(response.data.user));
                    setUser(response.data.user); 
                    navigate("/products");
                })
                .catch((err) => {
                    alert(err.response?.data?.message || "Greška prilikom prijave");
                });
        }
    };

    return (
        <div id="users-page">
            <div className="form-container">
                <h1>{mode === "REGISTER" ? "Join the Hive" : "Buzz in"}</h1>
                <h2 className="page-subtitle">
                    {mode === "REGISTER"
                        ? "Create an account to start buzzing with shopping!"
                        : "Sign in to your hive."}
                </h2>
                <UserForm
                    mode={mode}
                    user={user}
                    setUser={setUserForm}
                    handleSubmit={handleSubmit}
                />
                <div className="switch-mode">
                    {mode === "REGISTER" ? (
                        <p>
                            Already part of the hive?{" "}
                            <button onClick={() => setMode("LOGIN")} className="switch-btn">
                                Buzz in
                            </button>
                        </p>
                    ) : (
                        <p>
                            Not buzzing with us yet?{" "}
                            <button onClick={() => setMode("REGISTER")} className="switch-btn">
                                Join the Hive
                            </button>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
