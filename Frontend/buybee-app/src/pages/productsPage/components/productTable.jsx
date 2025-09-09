import "./ProductTable.css";

export default function ProductTable({
    products,
    selectedProductId,
    onRowClick,
}) {
    if (products.length === 0) {
        return <div>Nema proizvoda za prikaz</div>;
    }

    return (
        <table id="tabela">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Naziv</th>
                    <th>Cena</th>
                    <th>Opis</th>
                </tr>
            </thead>
            <tbody>
                {products.map((p) => (
                    <tr
                        key={p.id}
                        className={selectedProductId === p.id ? "selected" : ""}
                        onClick={() => onRowClick(p)}
                    >
                        <td>{p.id}</td>
                        <td>{p.name}</td>
                        <td>{p.price}</td>
                        <td>{p.description}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
