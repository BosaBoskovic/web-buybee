import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./UpdateProfilePage.css";

export default function UpdateProfilePage() {
    const { id } = useParams();

    const [message, setMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [uploading, setUploading] = useState(false);

    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
    const userId = id || loggedUser?.id; 
    
    const navigate = useNavigate();

    const [user, setUser] = useState({
        name: "",
        surname: "",
        username: "",
        email: "",
        phone: "",
        password: "",
        currentPassword: "",
        birthDate: "",
        profilePicture: "",
        description: "",
    });
    
    useEffect(() => {
        axios
            .get(`http://localhost:5000/users/${userId}`, {
                headers: { "user-id": userId },
            })
            .then((res) => {
                setUser(res.data);
                if (res.data.profilePicture) {
                    setPreviewUrl(`http://localhost:5000${res.data.profilePicture}`);
                }
            })
            .catch((err) => console.error(err));
    }, [userId]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            // Kreiraj preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUploading(true);

        try {
            let updatedUser = { ...user };

            // Ako je izabrana nova slika, prvo je upload-uj
            if (selectedImage) {
                const formData = new FormData();
                formData.append('images', selectedImage);

                const uploadRes = await axios.post('http://localhost:5000/api/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                // Dobij putanju uploadovane slike
                if (uploadRes.data.urls && uploadRes.data.urls.length > 0) {
                    updatedUser.profilePicture = uploadRes.data.urls[0];
                }
            }

            // Sada update-uj profil sa svim podacima
            const res = await axios.put(
                `http://localhost:5000/users/${userId}`, 
                updatedUser, 
                {
                    headers: { "user-id": userId },
                }
            );

            setMessage(res.data.message);
            setTimeout(() => {
                navigate(`/users/profile/${userId}`);
            }, 1500);
        } catch (err) {
            setMessage(err.response?.data?.message || "Greška pri ažuriranju profila.");
        } finally {
            setUploading(false);
        }
    };

    const updateField = (field, value) => {
        setUser({ ...user, [field]: value });
    };

    return (
        <div className="update-profile-page">
            <form className="user-form" onSubmit={handleSubmit}>
                <h1 className="form-title">🐝 Buzz Your Profile</h1>

                {message && <p className="error-msg">{message}</p>}

                {/* Preview slike */}
                {previewUrl && (
                    <div className="profile-picture-container">
                        <div className="profile-picture-preview">
                            <img src={previewUrl} alt="Profile preview" />
                        </div>
                        <button
                            type="button"
                            className="remove-image-btn"
                            onClick={() => {
                                setPreviewUrl("");
                                setSelectedImage(null);
                                setUser({ ...user, profilePicture: "" });
                            }}
                            title="Remove image"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Input za sliku */}
                <div className="input-wrapper">
                    <input
                        type="file"
                        id="profilePicture"
                        accept="image/*"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                    />
                    <button 
                        type="button"
                        onClick={() => document.getElementById('profilePicture').click()}
                        className="upload-btn"
                    >
                        📷 Pick your bee look
                    </button>
                </div>

                <div className="input-group">
                    <div className="input-wrapper">
                        <input
                            type="text"
                            placeholder="First name"
                            value={user.name}
                            onChange={(e) => updateField("name", e.target.value)}
                            className="input-field"
                        />
                    </div>
                    <div className="input-wrapper">
                        <input
                            type="text"
                            placeholder="Last name"
                            value={user.surname}
                            onChange={(e) => updateField("surname", e.target.value)}
                            className="input-field"
                        />
                    </div>
                </div>

                <div className="input-group">
                    <div className="input-wrapper">
                        <input
                            type="text"
                            placeholder="Username"
                            value={user.username}
                            onChange={(e) => updateField("username", e.target.value)}
                            className="input-field"
                        />
                    </div>
                    <div className="input-wrapper">
                        <input
                            type="email"
                            placeholder="Email"
                            value={user.email}
                            onChange={(e) => updateField("email", e.target.value)}
                            className="input-field"
                        />
                    </div>
                </div>

                <div className="input-group">
                    <div className="input-wrapper">
                        <input
                            type="tel"
                            placeholder="Phone"
                            value={user.phone}
                            onChange={(e) => updateField("phone", e.target.value)}
                            className="input-field"
                        />
                    </div>
                    <div className="input-wrapper">
                        <input
                            type="date"
                            placeholder="BirthDate"
                            value={user.birthDate || ""}
                            onChange={(e) => updateField("birthDate", e.target.value)}
                            className="input-field"
                        />
                    </div>
                </div>

                <div className="input-wrapper">
                    <input
                        type="text"
                        placeholder="Description"
                        value={user.description}
                        onChange={(e) => updateField("description", e.target.value)}
                        className="input-field"
                    />
                </div>

                <div className="input-group">
                    <div className="input-wrapper">
                        <input
                            type="password"
                            placeholder="New password"
                            value={user.password}
                            onChange={(e) => updateField("password", e.target.value)}
                            className="input-field"
                        />
                    </div>
                    <div className="input-wrapper">
                        <input
                            type="password"
                            placeholder="Current password"
                            value={user.currentPassword}
                            onChange={(e) => updateField("currentPassword", e.target.value)}
                            className="input-field"
                        />
                    </div>
                </div>

                <button type="submit" className="submit-btn" disabled={uploading}>
                    {uploading ? "⏳ Uploading..." : "✨ Confirm"}
                </button>
            </form>
        </div>
    );
}