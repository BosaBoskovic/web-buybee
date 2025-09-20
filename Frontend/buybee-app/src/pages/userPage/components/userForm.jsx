export default function UserForm({ mode, user, setUser, handleSubmit }) {
    const updateField = (field, value) => {
        setUser({ ...user, [field]: value });
    };

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
            }}
            className="user-form"
        >
            {mode === "REGISTER" && (
                <>
                    <input
                        type="text"
                        placeholder="Ime"
                        value={user.name}
                        onChange={(e) => updateField("name", e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="Prezime"
                        value={user.surname}
                        onChange={(e) => updateField("surname", e.target.value)}
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        value={user.email}
                        onChange={(e) => updateField("email", e.target.value)}
                    />
                    <input
                        type="tel"
                        placeholder="Telefon"
                        value={user.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                    />
                    <select
                        value={user.role}
                        onChange={(e) => updateField("role", e.target.value)}
                    >
                        <option value="Kupac">Kupac</option>
                        <option value="Prodavac">Prodavac</option>
                    </select>
                </>
            )}

            <input
                type="text"
                placeholder="Korisničko ime"
                value={user.username}
                onChange={(e) => updateField("username", e.target.value)}
            />
            <input
                type="password"
                placeholder="Lozinka"
                value={user.password}
                onChange={(e) => updateField("password", e.target.value)}
            />

            <button type="submit">
                {mode === "REGISTER" ? "Registruj se" : "Prijavi se"}
            </button>
        </form>
    );
}
