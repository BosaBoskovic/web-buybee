// ProductTable.jsx
import "./ProductTable.css";
import { useNavigate } from "react-router-dom";

export default function ProductTable({ products, selectedProductId }) {
  const navigate = useNavigate();

  if (!products || products.length === 0) {
    return <div>No available products.</div>;
  }

  return (
    <div className="products-grid">
      {products.map((p) => (
        <div
          key={p.id}
          className={`product-card ${selectedProductId === p.id ? "selected" : ""}`}
          onClick={() => navigate(`/products/${p.id}`)}
        >
          <div className="product-card-image">
            <img
              src={
                p.images?.[0]
                  ? `http://localhost:5000${p.images[0]}`
                  : "/placeholder.png"
              }
              alt={p.name}
            />
          </div>
          <div className="product-info">
            <h3>{p.name}</h3>
            <p>{p.price} RSD</p>
          </div>
        </div>
      ))}
    </div>
  );
}
