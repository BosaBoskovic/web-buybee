import React from "react";
import { useNavigate, useLocation} from "react-router-dom";
import { MdOutlinePerson } from "react-icons/md";
import { IoLogOutOutline } from "react-icons/io5";
import { useState } from "react";

export default function Header({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const handleViewProfile = () => {
    if (user) navigate(`/users/profile/${user.id}`);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    if (onLogout) onLogout();
    setMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search)}`);
     
    }else {
        navigate(`/products`);
    }
    setSearch("");
  };


  return (
    <header>
      {menuOpen && (
        <div className="menu-overlay" onClick={() => setMenuOpen(false)} />
      )}
      
      <div className="header-container">
        <div className="logo">BuyBee</div>

        {location.pathname.startsWith("/products") && (
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">🔍</button>
          </form>
        )}

        <div className="profile-wrapper">
          {user ? (
            <>
              <button className="profile-btn" onClick={() => setMenuOpen(!menuOpen)}>
                <MdOutlinePerson size={20} />
                <span>{user.name}</span>
              </button>
              <div className={`profile-menu ${menuOpen ? "open" : ""}`}>
                <button onClick={handleViewProfile}>
                  <MdOutlinePerson size={18} />
                  View Profile
                </button>
                <button onClick={handleLogout}>
                  <IoLogOutOutline size={18} />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <button 
                className="profile-btn" 
                onClick={() => navigate("/users")}
              >
                Buzz in
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}