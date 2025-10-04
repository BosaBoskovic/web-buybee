import { useState } from "react";
import "./userForm.css";

export default function UserForm({ mode, user, setUser, handleSubmit }) {
    const [errors, setErrors] = useState({});
    const [confirmPassword, setConfirmPassword] = useState("");

    const updateField = (field, value) => {
        setUser({ ...user, [field]: value });

        if (value.trim() !== "") {
            setErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const validate = () => {
        const newErrors = {};
        if (mode === "REGISTER") {
            if (!user.name?.trim()) newErrors.name = "What's your first name, busy bee?";
            if (!user.surname?.trim()) newErrors.surname = "Don't forget your last name!";
            if (!user.email?.trim()) newErrors.email = "We need your email to send some buzz!";
            if (!user.phone?.trim()) newErrors.phone = "A phone number helps us stay in touch!";
            if (!user.role?.trim()) newErrors.role = "Pick your role in the hive!";
            if (!confirmPassword.trim()) newErrors.confirmPassword = "Please confirm your password!";
            else if (user.password !== confirmPassword) newErrors.confirmPassword = "Passwords don't match!";
        }
        if (!user.username?.trim()) newErrors.username = "Choose a buzzing username!";
        if (!user.password?.trim()) newErrors.password = "Set a sweet password!";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            handleSubmit();
        }
    };

    return (
        <form onSubmit={onSubmit} className="user-form">
            
            {mode === "REGISTER" && (
                <>
                <div className="form-group">
                    <div className="input-wrapper">
                        <input
                            type="text"
                            placeholder="First Name"
                            value={user.name}
                            onChange={(e) => updateField("name", e.target.value)}
                            className="input-field"
                        />
                        {errors.name && <small className="error-msg">{errors.name}</small>}
                    </div>

                    <div className="input-wrapper">
                    <input
                        type="text"
                        placeholder="Last Name"
                        value={user.surname}
                        onChange={(e) => updateField("surname", e.target.value)}
                        className="input-field"
                    />
                    {errors.surname && <small className="error-msg">{errors.surname}</small>}
                    </div>
                    </div>

                    <div className="form-group">
                    <div className="input-wrapper">
                    <input
                        type="email"
                        placeholder="Email Address"
                        value={user.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        className="input-field"
                    />
                    {errors.email && <small className="error-msg">{errors.email}</small>}
                    </div>

                    <div className="input-wrapper">
                    <input
                        type="tel"
                        placeholder="Phone"
                        value={user.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        className="input-field"
                    />
                    {errors.phone && <small className="error-msg">{errors.phone}</small>}
                    </div>
                    </div>

                    <div className="form-group">
                    <div className="input-wrapper">
                    <select
                        value={user.role}
                        onChange={(e) => updateField("role", e.target.value)}
                        className="input-field"
                    >
                        <option value="Kupac">Customer</option>
                        <option value="Prodavac">Seller</option>
                    </select>
                    </div>
                    </div>
                </>
            )}

            <div className="input-wrapper">
            <input
                type="text"
                placeholder="Username"
                value={user.username}
                onChange={(e) => updateField("username", e.target.value)}
                className="input-field"
            />
            {errors.username && <small className="error-msg">{errors.username}</small>}
            </div>

            <div className="input-wrapper">
            <input
                type="password"
                placeholder="Password"
                value={user.password}
                onChange={(e) => updateField("password", e.target.value)}
                className="input-field"
            />
            {errors.password && <small className="error-msg">{errors.password}</small>}
            </div>

            {mode === "REGISTER" && (
                <div className="input-wrapper">
                    <input
                        type="password"
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="input-field"
                    />
                    {errors.confirmPassword && (
                        <small className="error-msg">{errors.confirmPassword}</small>
                    )}
                </div>
            )}

            <button type="submit" className="submit-btn">
                {mode === "REGISTER" ? "Register" : "Sign in"}
            </button>
        </form>
    );
}
