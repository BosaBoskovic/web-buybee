import { HashRouter, Routes, Route } from "react-router-dom";
import ProductPage from "./pages/productsPage/productPage.jsx";
import ProductDetails from "./pages/productsPage/components/productDetails.jsx";
import UsersPage from "./pages/userPage/userPage.jsx";
import UserProfilePage from "./pages/userPage/userProfilePage.jsx";
import UpdateProfilePage from "./pages/userPage/updateProfilePage.jsx";

import "./App.css";

function App() {
    return (
        <div className="App">
            <HashRouter>
                <Routes>
                    <Route path="/products" element={<ProductPage />} />
                    <Route path="/products/:id" element={<ProductDetails />} />
                    <Route path="/users" element={<UsersPage />} />
                    <Route
                        path="/users/profile/:id"
                        element={<UserProfilePage />}
                    />
                    <Route path="/users/update" element={<UpdateProfilePage />} />
                </Routes>
            </HashRouter>
        </div>
    );
}

export default App;
