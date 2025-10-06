import { useState, useEffect } from "react";
import axios from "axios";
import MapPicker from "./mapPicker";
import "./productForm.css";

export default function ProductForm({ selectedProduct, setSelectedProduct, mode, handleSubmit }) {
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    return () => {
      selectedProduct.images?.forEach(url => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [selectedProduct.images]);

  useEffect(() => {
    axios.get("http://localhost:5000/categories")
      .then(res => setCategories(res.data))
      .catch(err => console.error("Error loading categories:", err));
  }, []);
  
  useEffect(() => {
    if (mode === "EDIT" && selectedProduct?.category && !selectedProduct.categorySelect) {
      setSelectedProduct(prev => ({
        ...prev,
        categorySelect: prev.category?.name || prev.category
      }));
    }
  }, [mode, selectedProduct, setSelectedProduct]);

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

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files);
    const imageUrls = files.map(file => URL.createObjectURL(file));
    
    setSelectedProduct((prev) => {
      const currentImages = Array.isArray(prev.images) ? prev.images : [];
      return { 
        ...prev, 
        images: [...currentImages, ...imageUrls],
        imageFiles: [...(prev.imageFiles || []), ...files]
      };
    });
    
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.images;
      return newErrors;
    });
  };

  const removeImage = (index) => {
    setSelectedProduct((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleLocationChange = (newLocation) => {
    setSelectedProduct((prev) => ({
      ...prev,
      location: newLocation
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!selectedProduct.name?.trim()) newErrors.name = "Name is required.";
    if (!selectedProduct.price || isNaN(selectedProduct.price) || Number(selectedProduct.price) <= 0)
      newErrors.price = "Price must be a positive number.";
    if (!selectedProduct.description?.trim()) newErrors.description = "Description is required.";
    if (!selectedProduct.images || selectedProduct.images.length === 0)
      newErrors.images = "At least one image is required.";

    if (!selectedProduct.category || 
      (typeof selectedProduct.category === 'string' && selectedProduct.category.trim() === "") ||
      (typeof selectedProduct.category === 'object' && !selectedProduct.category.name)) {
      newErrors.category = "Category is required.";
    }  
    
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      handleSubmit();
    }
  };

  return (
    <form id="form" onSubmit={handleFormSubmit} className="product-form">
      <div className="form-grid">

        <div className="form-section">
          <label htmlFor="name">Name</label>
          <input type="text" name="name" id="name" value={selectedProduct.name || ""} onChange={handleChange} />
          {errors.name && <span className="error">{errors.name}</span>}
        </div>

        <div className="form-section">
          <label htmlFor="price">Price</label>
          <input type="number" name="price" id="price" value={selectedProduct.price || ""} onChange={handleChange} />
          {errors.price && <span className="error">{errors.price}</span>}
        </div>

        <div className="form-section">
          <label htmlFor="description">Description</label>
          <textarea name="description" id="description" value={selectedProduct.description || ""} onChange={handleChange} />
          {errors.description && <span className="error">{errors.description}</span>}
        </div>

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

        {/* NOVA SEKCIJA ZA MAPU */}
        <div className="form-section location-section">
          <div className="location-header">
            <label>Location (optional)</label>
            <button 
              type="button" 
              className="toggle-map-btn"
              onClick={() => setShowMap(!showMap)}
            >
              {showMap ? '🗺️ Hide map' : '🗺️ Choose on the map'}
            </button>
          </div>

          {showMap && (
            <MapPicker 
              location={selectedProduct.location}
              onLocationChange={handleLocationChange}
            />
          )}

          <div className="location-row">
            <input 
              type="number" 
              step="any"
              name="location.longitude" 
              placeholder="Longitude" 
              value={selectedProduct.location?.longitude || ""} 
              onChange={handleChange} 
            />
            <input 
              type="number" 
              step="any"
              name="location.latitude" 
              placeholder="Latitude" 
              value={selectedProduct.location?.latitude || ""} 
              onChange={handleChange} 
            />
            <input 
              type="text" 
              name="location.street" 
              placeholder="Street" 
              value={selectedProduct.location?.street || ""} 
              onChange={handleChange} 
            />
            <input 
              type="text" 
              name="location.city" 
              placeholder="City" 
              value={selectedProduct.location?.city || ""} 
              onChange={handleChange} 
            />
            <input 
              type="text" 
              name="location.postalCode" 
              placeholder="Postal Code" 
              value={selectedProduct.location?.postalCode || ""} 
              onChange={handleChange} 
            />
          </div>
        </div>

        <div className="form-section">
          <label>Category</label>
          <div className="category-row">
            <select
              value={selectedProduct.categorySelect || ""}
              onChange={(e) => {
                const value = e.target.value;
                if (value === "new") {
                  setSelectedProduct((prev) => ({
                    ...prev,
                    categorySelect: "new",
                    category: "",
                  }));
                } else {
                  const selectedCat = categories.find(cat => cat.name === value);
                  setSelectedProduct((prev) => ({
                    ...prev,
                    categorySelect: value,
                    category: selectedCat || value,
                  }));
                }
              }}
            >
              <option value="">Select</option>
              <option value="new">Add new category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>

            {selectedProduct.categorySelect === "new" && (
              <input
                type="text"
                name="category"
                placeholder="Enter new category"
                value={selectedProduct.category || ""}
                onChange={handleChange}
              />
            )}
            {errors.category && <span className="error">{errors.category}</span>}
          </div>
        </div>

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