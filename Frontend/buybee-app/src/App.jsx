import { useState, useEffect } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import ProductPage from "./pages/productsPage/productPage.jsx";
import ProductDetails from "./pages/productsPage/components/productDetails.jsx";
import UsersPage from "./pages/userPage/userPage.jsx";
import UserProfilePage from "./pages/userPage/userProfilePage.jsx";
import UpdateProfilePage from "./pages/userPage/updateProfilePage.jsx";
import Header from "./pages/headerPages/headerPage.jsx";
import MyPurchasesPage from "./pages/headerPages/myPurchasesPage.jsx";
import MySalesPage from "./pages/headerPages/mySalesPage.jsx";
import AdminReportsPage from "./pages/headerPages/adminReportsPage.jsx";
import AdminReviewsPage from "./pages/headerPages/adminReviewsPage.jsx";
<<<<<<< HEAD
import AllUsers from "./pages/headerPages/allUsers.jsx";
=======
import SuspiciousUsers from "./pages/headerPages/suspiciousUsersPage.jsx";
>>>>>>> de68e15ccc8f2259a4265a597469adaaa9dd12f3
import "./App.css";

function App() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem("loggedUser"));
        if (storedUser) {
            setUser(storedUser);
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("loggedUser");
        //window.location.reload();
        setUser(null);
    };

    return (
        <HashRouter>
            <Header user={user} onLogout={handleLogout} />
            <div className="App" style={{ marginTop: "80px" }}>
                <Routes>
                    <Route path="/categories/:id/products" element={<ProductPage user={user} />} />
                    <Route path="/products" element={<ProductPage user={user} />} />
                    <Route path="/products/:id" element={<ProductDetails />} />
                    <Route path="/users" element={<UsersPage setUser={setUser} />} />
                    <Route path="/users/profile/:id" element={<UserProfilePage />} />
                    <Route path="/users/update/:id" element={<UpdateProfilePage />} />
                    <Route path="/purchases/:id" element={<MyPurchasesPage />} />
                    <Route path="/sales/:id" element={<MySalesPage />} />
                    <Route path="/admin/reports" element={<AdminReportsPage />} />
                    <Route path="/admin/reviews" element={<AdminReviewsPage />} />
                    <Route path="/admin/users" element={<AllUsers user={user} />} />
                    <Route path="/admin/suspicious" element={<SuspiciousUsers />} />
                </Routes>
            </div>
        </HashRouter>
    );
}

export default App;
