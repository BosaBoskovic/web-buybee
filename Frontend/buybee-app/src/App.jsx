import { HashRouter, Routes, Route } from "react-router-dom";
import ProductPage from "./pages/productsPage/productPage.jsx";

import "./App.css";

function App() {
    return (
        <div className="App">
            <HashRouter>
                <Routes>
                    <Route path="/products" element={<ProductPage />} />
                </Routes>
            </HashRouter>
        </div>
    );
}

export default App;
