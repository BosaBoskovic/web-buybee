import "./ProductTable.css";
import { Link, useNavigate } from "react-router-dom";

export default function ProductTable({
    products,
    selectedProductId,
    onRowClick,
}) {
    const navigate = useNavigate();
    if (products.length === 0) {
        return <div>No available products.</div>;
    }

    return (
        <table id="tabela">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                </tr>
            </thead>
            <tbody>
                {products.map((p) => (
                    <tr
                        key={p.id}
                        className={selectedProductId === p.id ? "selected" : ""}
                        onClick={() => navigate(`/products/${p.id}`)}
                        style={{ cursor: "pointer" }}
                    >
                        <td>{p.id}</td>
                        <td>{p.name}</td>
                        <td>{p.price}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
