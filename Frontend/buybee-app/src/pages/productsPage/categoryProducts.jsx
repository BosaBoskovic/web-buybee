import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./categoryProducts.css";

export default function CategoryProducts() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoryName, setCategoryName] = useState("");

  useEffect(() => {
    setLoading(true);
    setError(null);

    // Fetch products for this category
    fetch(`http://localhost:5000/categories/${id}/products`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch products");
        return res.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading products:", err);
        setError(err.message);
        setLoading(false);
      });

    // Fetch category name
    fetch(`http://localhost:5000/categories`)
      .then(res => res.json())
      .then(categories => {
        const category = categories.find(c => c.id === parseInt(id));
        if (category) setCategoryName(category.name);
      })
      .catch(err => console.error("Error loading category:", err));
  }, [id]);

  if (loading) {
    return (
      <div className="category-products-container">
        <div className="loading">Loading products... 🐝</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="category-products-container">
        <div className="error">Error: {error}</div>
        <button 
          className="back-btn" 
          onClick={() => navigate("/products")}
          style={{ margin: "1rem auto", display: "block" }}
        >
          ← Back to All Products
        </button>
      </div>
    );
  }

  return (
    <div className="category-products-container">
      <div className="category-header">
        <button className="back-btn" onClick={() => navigate("/products")}>
          ← Back to All Products
        </button>
        <h1 className="category-title">
          {categoryName || "Category"} 
          <span className="product-count">({products.length} products)</span>
        </h1>
      </div>

      {products.length === 0 ? (
        <div className="no-products">
          <p>No products found in this category 😔</p>
        </div>
      ) : (
        <div className="products-grid">
          {products.map(product => (
            <div 
              key={product.id} 
              className="product-card"
              onClick={() => navigate(`/products/${product.id}`)}
            >
              <div className="product-image">
                {product.images && product.images[0] ? (
                  <img src={product.images[0]} alt={product.name} />
                ) : (
                  <div className="no-image">📦</div>
                )}
              </div>
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-price">${product.price}</p>
                <p className="product-location">📍 {product.location}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}