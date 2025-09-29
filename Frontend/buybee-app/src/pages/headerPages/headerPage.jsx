import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdOutlinePerson } from "react-icons/md";
import { IoLogOutOutline } from "react-icons/io5";

export default function Header({ user, onLogout }) {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleProfileClick = () => {
        setMenuOpen(!menuOpen);
    };

    const handleViewProfile = () => {
        if (user) navigate(`/users/profile/${user.id}`);
        setMenuOpen(false);
    };

    const handleLogout = () => {
        if (onLogout) onLogout();
        setMenuOpen(false);
    };

    return (
        <header>
            <div className="header-container">
                <div className="logo">BuyBee</div>
                <div className="header-buttons">
                    {user ? (
                        <>
                            <button className="profile-btn" onClick={handleProfileClick}>
                                <MdOutlinePerson size={24} />
                                {user.name}
                            </button>
                            <div className={`profile-menu ${menuOpen ? "open" : ""}`}>
                                <button onClick={handleViewProfile}>
                                    <MdOutlinePerson style={{ marginRight: "0.5rem" }} />
                                    View Profile
                                </button>
                                <button onClick={handleLogout}>
                                    <IoLogOutOutline style={{ marginRight: "0.5rem" }} />
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <button onClick={() => navigate("/users")}>Login / Register</button>
                    )}
                </div>
            </div>
        </header>
    );
}
