import { useState, useEffect } from "react";
import axios from "axios";
import "./productForm.css";

export default function ProductForm({ selectedProduct, setSelectedProduct, mode, handleSubmit }) {
  const [errors, setErrors] = useState({});

  useEffect(() => {
    return () => {
      selectedProduct.images?.forEach(url => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [selectedProduct.images]);

  // Validacija pojedinačnih polja
  const validateField = (field, value) => {
    let error = "";

    if (field === "name" && !value.trim()) error = "Name is required.";
    if (field === "price" && (!value || isNaN(value) || Number(value) <= 0))
      error = "Price must be a positive number.";
    if (field === "description" && !value.trim()) error = "Description is required.";

    setErrors((prev) => {
      const newErrors = { ...prev };
      if (error) newErrors[field] = error;
      else delete newErrors[field];
      return newErrors;
    });
  };

  // Promena input polja
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("location.")) {
      const locField = name.split(".")[1];
      setSelectedProduct((prev) => ({
        ...prev,
        location: { ...(prev.location || {}), [locField]: value },
      }));
    } else {
      setSelectedProduct((prev) => ({ ...prev, [name]: value }));
    }

    validateField(name, value);
  };

  // Dodavanje slika - šalji fajlove na server
const handleFilesChange = (e) => {
  const files = Array.from(e.target.files);
  
  // Kreiraj privremene URL-ove
  const imageUrls = files.map(file => URL.createObjectURL(file));
  
  setSelectedProduct((prev) => {
    const currentImages = Array.isArray(prev.images) ? prev.images : [];
    return { 
      ...prev, 
      images: [...currentImages, ...imageUrls],
      imageFiles: [...(prev.imageFiles || []), ...files] // Čuvaj i fajlove za upload
    };
  });
  
  setErrors((prev) => {
    const newErrors = { ...prev };
    delete newErrors.images;
    return newErrors;
  });
};

  // Uklanjanje slike
  const removeImage = (index) => {
    setSelectedProduct((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // Submit forme
const handleFormSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!selectedProduct.name?.trim()) newErrors.name = "Name is required.";
    if (!selectedProduct.price || isNaN(selectedProduct.price) || Number(selectedProduct.price) <= 0)
      newErrors.price = "Price must be a positive number.";
    if (!selectedProduct.description?.trim()) newErrors.description = "Description is required.";
    if (!selectedProduct.images || selectedProduct.images.length === 0)
      newErrors.images = "At least one image is required.";

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      handleSubmit(); // ← Poziva prop funkciju iz ProductsPage
    }
};

  return (
    <form id="form" onSubmit={handleFormSubmit} className="product-form">
      <div className="form-grid">

        {/* Name */}
        <div className="form-section">
          <label htmlFor="name">Name</label>
          <input type="text" name="name" id="name" value={selectedProduct.name || ""} onChange={handleChange} />
          {errors.name && <span className="error">{errors.name}</span>}
        </div>

        {/* Price */}
        <div className="form-section">
          <label htmlFor="price">Price</label>
          <input type="number" name="price" id="price" value={selectedProduct.price || ""} onChange={handleChange} />
          {errors.price && <span className="error">{errors.price}</span>}
        </div>

        {/* Description */}
        <div className="form-section">
          <label htmlFor="description">Description</label>
          <textarea name="description" id="description" value={selectedProduct.description || ""} onChange={handleChange} />
          {errors.description && <span className="error">{errors.description}</span>}
        </div>

        {/* Images */}
        <div className="form-section">
          <label htmlFor="images">Images</label>
          <input type="file" accept="image/*" multiple onChange={handleFilesChange} />
          {errors.images && <span className="error">{errors.images}</span>}
          <div className="image-preview">
            {selectedProduct.images?.map((img, index) => (
              <div key={index} className="image-container">
                <img src={img} alt={`Preview ${index + 1}`} />
                <button type="button" onClick={() => removeImage(index)}>×</button>
              </div>
            ))}
          </div>
        </div>

        {/* Location */}
        <div className="form-section">
          <label>Location (optional)</label>
          <div className="location-row">
            <input type="number" name="location.longitude" placeholder="Longitude" value={selectedProduct.location?.longitude || ""} onChange={handleChange} />
            <input type="number" name="location.latitude" placeholder="Latitude" value={selectedProduct.location?.latitude || ""} onChange={handleChange} />
            <input type="text" name="location.street" placeholder="Street" value={selectedProduct.location?.street || ""} onChange={handleChange} />
            <input type="text" name="location.city" placeholder="City" value={selectedProduct.location?.city || ""} onChange={handleChange} />
            <input type="text" name="location.postalCode" placeholder="Postal Code" value={selectedProduct.location?.postalCode || ""} onChange={handleChange} />
          </div>
        </div>

        {/* Category */}
        <div className="form-section">
          <label htmlFor="category">Category (optional)</label>
          <input type="text" name="category" id="category" value={selectedProduct.category || ""} onChange={handleChange} />
        </div>

        {/* Sale Type */}
        <div className="form-section">
          <label htmlFor="saleType">Sale Type</label>
          <select name="saleType" id="saleType" value={selectedProduct.saleType || ""} onChange={handleChange}>
            <option value="fixedPrice">Fixed Price</option>
            <option value="auction">Auction</option>
          </select>
        </div>

      </div>

      <button type="submit" className="submit-dugme">
        {mode === "EDIT" ? "Izmeni" : "Send"}
      </button>
    </form>
  );
}
