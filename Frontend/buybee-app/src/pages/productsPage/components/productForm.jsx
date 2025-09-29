import { useState } from "react";
import "./productForm.css";

export default function ProductForm({ handleSubmit, selectedProduct, setSelectedProduct, mode }) {
    const [errors, setErrors] = useState({});

    const validateField = (field, value) => {
        let error = "";

        if (field === "name" && !value.trim()) error = "Name is required.";
        if (field === "price" && (!value || isNaN(value) || Number(value) <= 0)) error = "Price must be a positive number.";
        if (field === "description" && !value.trim()) error = "Description is required.";
        if (field === "images" && (!selectedProduct.images || selectedProduct.images.length === 0)) error = "At least one image is required.";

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
            validateField("location", value);
        } else {
            setSelectedProduct((prev) => ({ ...prev, [name]: value }));
            validateField(name, value);
        }
    };

    const handleFilesChange = (e) => {
        const files = Array.from(e.target.files);
        files.forEach((file) => {
            const reader = new FileReader();
            reader.onload = () => {
                setSelectedProduct((prev) => ({
                    ...prev,
                    images: [...(prev.images || []), reader.result],
                }));
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index) => {
            setSelectedProduct((prev) => ({
                ...prev,
                images: prev.images.filter((_, i) => i !== index),
            }));
        };

        const handleFormSubmit = (e) => {
        e.preventDefault();

        const newErrors = {};

        if (!selectedProduct.name?.trim()) newErrors.name = "Name is required.";
        if (!selectedProduct.price || isNaN(selectedProduct.price) || Number(selectedProduct.price) <= 0)
            newErrors.price = "Price must be a positive number.";
        if (!selectedProduct.description?.trim()) newErrors.description = "Description is required.";
        if (!selectedProduct.images || selectedProduct.images.length === 0) newErrors.images = "At least one image is required.";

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

                <div className="form-section">
                    <label htmlFor="category">Category (optional)</label>
                    <input type="text" name="category" id="category" value={selectedProduct.category || ""} onChange={handleChange} />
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
