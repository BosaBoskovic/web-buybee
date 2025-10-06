import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MdOutlinePerson, MdCategory, MdFilterList, MdShoppingCart, MdStorefront, MdAdminPanelSettings, MdRateReview, MdPeople } from "react-icons/md";
import { IoLogOutOutline } from "react-icons/io5";
import axios from "axios";
import { MdWarning } from "react-icons/md";

export default function Header({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  
  // Filter state
  const [filters, setFilters] = useState({
    priceFrom: "",
    priceTo: "",
    saleType: "",
    category: "",
    location: ""
  });

  // Učitaj kategorije
  useEffect(() => {
    axios.get("http://localhost:5000/categories")
      .then(res => setCategories(res.data))
      .catch(err => console.error(err));
  }, []);

  const handleViewProfile = () => {
    if (user) navigate(`/users/profile/${user.id}`);
    setMenuOpen(false);
  };

  const handleMyPurchases = () => {
    if (user) navigate(`/purchases/${user.id}`);
    setMenuOpen(false);
  };

  const handleMySales = () => {
    if (user) navigate(`/sales/${user.id}`);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    if (onLogout) onLogout();
    setMenuOpen(false);
    navigate("/products");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search)}`);
    } else {
      navigate(`/products`);
    }
    setSearch("");
  };

  const handleCategoryClick = (categoryId) => {
    navigate(`/categories/${categoryId}/products`);
    setCategoriesOpen(false);
  };

  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  const handleApplyFilters = () => {
    const params = new URLSearchParams();
    
    if (filters.priceFrom) params.append("priceFrom", filters.priceFrom);
    if (filters.priceTo) params.append("priceTo", filters.priceTo);
    if (filters.saleType) params.append("saleType", filters.saleType);
    if (filters.category) params.append("category", filters.category);
    if (filters.location) params.append("location", filters.location);

    navigate(`/products?${params.toString()}`);
    setFiltersOpen(false);
  };

  const handleResetFilters = () => {
    setFilters({
      priceFrom: "",
      priceTo: "",
      saleType: "",
      category: "",
      location: ""
    });
    navigate("/products");
    setFiltersOpen(false);
  };

  return (
    <header>
      {(menuOpen || categoriesOpen || filtersOpen) && (
        <div 
          className="menu-overlay" 
          onClick={() => {
            setMenuOpen(false);
            setCategoriesOpen(false);
            setFiltersOpen(false);
          }} 
        />
      )}
      
      <div className="header-container">
        <div className="logo" onClick={() => navigate("/products")}>BuyBee</div>

        {location.pathname.startsWith("/products") && (
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">Search</button>
          </form>
        )}

        <div className="header-actions">
          {/* Categories dropdown */}
          <div className="dropdown-wrapper">
            <button 
              className="header-action-btn"
              onClick={() => {
                setCategoriesOpen(!categoriesOpen);
                setFiltersOpen(false);
                setMenuOpen(false);
              }}
            >
              <MdCategory size={20} />
              <span>Categories</span>
            </button>
            <div className={`dropdown-menu ${categoriesOpen ? "open" : ""}`}>
              <div className="dropdown-header">Select Category</div>
              {categories.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className="dropdown-item"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Filters dropdown */}
          <div className="dropdown-wrapper">
            <button 
              className="header-action-btn"
              onClick={() => {
                setFiltersOpen(!filtersOpen);
                setCategoriesOpen(false);
                setMenuOpen(false);
              }}
            >
              <MdFilterList size={20} />
              <span>Filters</span>
            </button>
            <div className={`dropdown-menu filters-menu ${filtersOpen ? "open" : ""}`}>
              <div className="dropdown-header">Filter Products</div>
              
              <div className="filter-group">
                <label>Price Range</label>
                <div className="price-inputs">
                  <input
                    type="number"
                    placeholder="From"
                    value={filters.priceFrom}
                    onChange={(e) => handleFilterChange("priceFrom", e.target.value)}
                    className="filter-input"
                  />
                  <span>-</span>
                  <input
                    type="number"
                    placeholder="To"
                    value={filters.priceTo}
                    onChange={(e) => handleFilterChange("priceTo", e.target.value)}
                    className="filter-input"
                  />
                </div>
              </div>

              <div className="filter-group">
                <label>Sale Type</label>
                <select
                  value={filters.saleType}
                  onChange={(e) => handleFilterChange("saleType", e.target.value)}
                  className="filter-select"
                >
                  <option value="">All</option>
                  <option value="fixedPrice">Fixed Price</option>
                  <option value="auction">Auction</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange("category", e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Location</label>
                <input
                  type="text"
                  placeholder="Enter location"
                  value={filters.location}
                  onChange={(e) => handleFilterChange("location", e.target.value)}
                  className="filter-input"
                />
              </div>

              <div className="filter-actions">
                <button 
                  type="button"
                  onClick={handleResetFilters}
                  className="filter-btn reset-btn"
                >
                  Reset
                </button>
                <button 
                  type="button"
                  onClick={handleApplyFilters}
                  className="filter-btn apply-btn"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>

          {/* Profile menu */}
          <div className="profile-wrapper">
            {user ? (
              <>
                <button className="profile-btn" onClick={() => {
                  setMenuOpen(!menuOpen);
                  setCategoriesOpen(false);
                  setFiltersOpen(false);
                }}>
                  <MdOutlinePerson size={20} />
                  <span>{user.name}</span>
                </button>
                <div className={`profile-menu ${menuOpen ? "open" : ""}`}>
                  <button onClick={handleViewProfile}>
                    <MdOutlinePerson size={18} />
                    View Profile
                  </button>
                  
                  {/* Prikaži My Purchases za kupce ili My Sales za prodavce */}
                  {user.role === "Kupac" ? (
                    <button onClick={handleMyPurchases}>
                      <MdShoppingCart size={18} />
                      My Purchases
                    </button>
                  ) : user.role === "Prodavac" ? (
                    <button onClick={handleMySales}>
                      <MdStorefront size={18} />
                      My Sales
                    </button>
                  ) : user.role === "Admin" ? (
                    <>
                      <button onClick={() => { navigate("/admin/users"); setMenuOpen(false); }}>
                        <MdPeople size={18} />
                        All Users
                      </button>
                      <button onClick={() => { navigate("/admin/reports"); setMenuOpen(false); }}>
                        <MdAdminPanelSettings size={18} />
                        Reports
                      </button>
                      <button onClick={() => { navigate("/admin/reviews"); setMenuOpen(false); }}>
                        <MdRateReview size={18} />
                        Reviews
                      </button>
                      <button onClick={() => { navigate("/admin/suspicious"); setMenuOpen(false); }}>
                        <MdWarning size={18} />
                        Suspicious Users
                      </button>
                    </>
                  ) : null}

                  <button onClick={handleLogout}>
                    <IoLogOutOutline size={18} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <button 
                className="profile-btn" 
                onClick={() => navigate("/users")}
              >
                Buzz in
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}