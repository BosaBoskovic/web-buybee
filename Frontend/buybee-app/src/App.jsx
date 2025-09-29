import { HashRouter, Routes, Route } from "react-router-dom";
import ProductPage from "./pages/productsPage/productPage.jsx";
import ProductDetails from "./pages/productsPage/components/productDetails.jsx";
import UsersPage from "./pages/userPage/userPage.jsx";
import UserProfilePage from "./pages/userPage/userProfilePage.jsx";
import UpdateProfilePage from "./pages/userPage/updateProfilePage.jsx";
import Header from "./pages/headerPages/headerPage.jsx";
import "./App.css";

function App() {
    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));

    const handleLogout = () => {
        localStorage.removeItem("loggedUser");
        window.location.reload();
    };

    return (
        <HashRouter>
            <Header user={loggedUser} onLogout={handleLogout} />
            <div className="App" style={{ marginTop: "80px" }}>
                <Routes>
                    <Route path="/products" element={<ProductPage />} />
                    <Route path="/products/:id" element={<ProductDetails />} />
                    <Route path="/users" element={<UsersPage />} />
                    <Route path="/users/profile/:id" element={<UserProfilePage />} />
                    <Route path="/users/update" element={<UpdateProfilePage />} />
                </Routes>
            </div>
        </HashRouter>
    );
}

export default App;
