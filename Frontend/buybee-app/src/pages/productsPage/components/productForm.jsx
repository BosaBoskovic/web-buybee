import { useState } from "react";

import "./productForm.css";

export default function ProfuctForm({
    handleSubmit,
    selectedProduct,
    setSelectedProduct,
    mode,
}) {
    const [errors, setErrors] = useState({});

    const validateField = (field, value) => {
        let error = "";

        if (field === "name") {
            if (!value.trim()) error = "Name is required.";
        }

        if (field === "price") {
            if (!value || isNaN(value) || Number(value) <= 0)
                error = "The price must be positive number.";
        }

        if (field === "description") {
            if (!value.trim()) error = "Description is required.";
        }

        if (field === "image") {
            if (!value.trim()) error = "Image URL is required.";
        }

        if (field === "location") {
            if (!value.trim()) error = "Location is required.";
        }

        setErrors((prev) => {
            const newErrors = { ...prev };
            if (error) {
                newErrors[field] = error;
            } else {
                delete newErrors[field];
            }

            return newErrors;
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setSelectedProduct((prev) => ({ ...prev, [name]: value }));

        validateField(name, value);
    };

    const handleFormSubmit = (e) => {
        e.preventDefault(); //sprečava reload stranice

        validateField("name", selectedProduct.name);
        validateField("price", selectedProduct.price);
        validateField("description", selectedProduct.description);

        if (
            Object.keys(errors).length > 0 ||
            !selectedProduct.name ||
            !selectedProduct.price ||
            !selectedProduct.description
        ) {
            return;
        }

        handleSubmit();
    };

    return (
        <form id="forma" onSubmit={handleFormSubmit}>
            <table>
                <tbody>
                    <tr>
                        <td>Name</td>
                        <td>
                            <input
                                type="text"
                                name="name"
                                value={selectedProduct.name || ""}
                                onChange={handleChange}
                            />
                            {errors.name && (
                                <div style={{ color: "red" }}>
                                    {errors.name}
                                </div>
                            )}
                        </td>
                    </tr>
                    <tr>
                        <td>Price</td>
                        <td>
                            <input
                                type="number"
                                name="price"
                                value={selectedProduct.price}
                                onChange={handleChange}
                            />
                            {errors.price && (
                                <div style={{ color: "red" }}>
                                    {errors.price}
                                </div>
                            )}
                        </td>
                    </tr>
                    <tr>
                        <td>Description</td>
                        <td>
                            <input
                                type="text"
                                name="description"
                                value={selectedProduct.description}
                                onChange={handleChange}
                            />
                            {errors.description && (
                                <div style={{ color: "red" }}>
                                    {errors.description}
                                </div>
                            )}
                        </td>
                    </tr>
                    <tr>
                        <td>Image URL</td>
                        <td>
                            <input
                                type="text"
                                name="image"
                                value={selectedProduct.image || ""}
                                onChange={handleChange}
                            />
                            {errors.image && (
                                <div style={{ color: "red" }}>
                                    {errors.image}
                                </div>
                            )}
                        </td>
                    </tr>
                    <tr>
                        <td>Location</td>
                        <td>
                            <input
                                type="text"
                                name="location"
                                value={selectedProduct.location || ""}
                                onChange={handleChange}
                            />
                            {errors.location && (
                                <div style={{ color: "red" }}>
                                    {errors.location}
                                </div>
                            )}
                        </td>
                    </tr>
                    <tr>
                        <td>Category</td>
                        <td>
                            <input
                                type="text"
                                name="category"
                                value={selectedProduct.category || ""}
                                onChange={handleChange}
                            />
                            {errors.category && (
                                <div style={{ color: "red" }}>
                                    {errors.category}
                                </div>
                            )}
                        </td>
                    </tr>

                    <tr>
                        <td>Sale Type</td>
                        <td>
                            <select
                                name="saleType"
                                onChange={handleChange}
                                value={selectedProduct.saleType || "fixedPrice"}
                            >
                                <option value="fixedPrice">Fixed Price</option>
                                <option value="auction">Auction</option>
                            </select>
                        </td>
                    </tr>
                    <tr>
                        <td colSpan={3}>
                            <input
                                className="submit-dugme"
                                type="submit"
                                value={mode === "EDIT" ? "Izmeni" : "Send"}
                                disabled={Object.keys(errors).length > 0}
                            />
                        </td>
                    </tr>
                </tbody>
            </table>
        </form>
    );
}
