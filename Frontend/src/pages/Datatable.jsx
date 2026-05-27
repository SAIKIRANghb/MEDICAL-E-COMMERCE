import React, { useEffect, useState } from "react";
import "./datatable.css";
import SellerSidebar from "../Components/SellerSidebar";
import { useNavigate } from "react-router-dom";
import { deleteAdminProduct, listAdminProductsPage, updateProductInventory } from "../sellerApi";

const columns = [
  { field: "sku", headerName: "SKU" },
  { field: "name", headerName: "Medicine Name" },
  { field: "category", headerName: "Category" },
  { field: "price", headerName: "Price" },
  { field: "stockQuantity", headerName: "Quantity" },
  { field: "status", headerName: "Status" },
];

export default function Datatable() {
  const [rows, setRows] = useState([]);
  const [editQuantity, setEditQuantity] = useState({});
  const [sortConfig, setSortConfig] = useState(null);
  const [error, setError] = useState("");
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [pageInfo, setPageInfo] = useState({
    page: 0,
    size: 10,
    totalPages: 0,
    totalElements: 0,
  });
  const navigate = useNavigate();

  const fetchInventory = async (nextPage = pageInfo.page) => {
    try {
      const data = await listAdminProductsPage({ page: nextPage, size: pageInfo.size });
      setRows(data.content || []);
      setPageInfo({
        page: data.page,
        size: data.size,
        totalPages: data.totalPages,
        totalElements: data.totalElements,
      });
      setError("");
    } catch (err) {
      setError(err.message || "Unable to fetch inventory");
    }
  };

  useEffect(() => {
    fetchInventory(0);
  }, []);

  const handleQuantityChange = async (row) => {
    const targetQuantity = Number(editQuantity[row.id]);
    if (Number.isNaN(targetQuantity)) {
      return;
    }

    const currentQuantity = Number(row.stockQuantity || 0);
    const delta = targetQuantity - currentQuantity;

    try {
      await updateProductInventory(row.id, delta);
      await fetchInventory(pageInfo.page);
    } catch (err) {
      setError(err.message || "Unable to update quantity");
    }
  };

  const handleDelete = async (row) => {
    try {
      await deleteAdminProduct(row.id);
      setArchiveTarget(null);
      await fetchInventory(pageInfo.page);
    } catch (err) {
      setError(err.message || "Unable to archive medicine");
    }
  };

  const handleInputChange = (id, value) => {
    setEditQuantity((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig?.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });

    const sortedRows = [...rows].sort((a, b) => {
      if (a[key] < b[key]) {
        return direction === "ascending" ? -1 : 1;
      }
      if (a[key] > b[key]) {
        return direction === "ascending" ? 1 : -1;
      }
      return 0;
    });

    setRows(sortedRows);
  };

  return (
    <div className="list">
      <SellerSidebar />
      <div className="listContainer">
        <div className="inventory-header">
          <div>
            <p className="inventory-eyebrow">Admin inventory</p>
            <h1>Medicines</h1>
          </div>
          <button className="add-medicine-button" onClick={() => navigate('/sellerAddMedicine')}>
            Add Medicine
          </button>
        </div>
        {error && <div className="table-alert">{error}</div>}
        <div className="simple-table">
          <div className="pagination-bar">
            <span>Total medicines: {pageInfo.totalElements}</span>
            <button disabled={pageInfo.page === 0} onClick={() => fetchInventory(pageInfo.page - 1)}>
              Prev
            </button>
            <span>Page {pageInfo.totalPages === 0 ? 0 : pageInfo.page + 1} of {pageInfo.totalPages}</span>
            <button disabled={pageInfo.page + 1 >= pageInfo.totalPages} onClick={() => fetchInventory(pageInfo.page + 1)}>
              Next
            </button>
          </div>
          <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.field} onClick={() => requestSort(column.field)} className="sortable">
                    {column.headerName}
                    {sortConfig?.key === column.field ? (
                      sortConfig.direction === "ascending" ? " ^" : " v"
                    ) : null}
                  </th>
                ))}
                <th>Update Quantity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {columns.map((column) => (
                    <td key={column.field}>
                      {column.field === "price" && `Rs ${Number(row[column.field]).toFixed(2)}`}
                      {column.field === "status" && (
                        <span className={`status-pill ${String(row.status || "").toLowerCase()}`}>
                          {row.status}
                        </span>
                      )}
                      {column.field !== "price" && column.field !== "status" && row[column.field]}
                    </td>
                  ))}
                  <td>
                    <div className="quantity-control">
                      <input
                        type="number"
                        min="0"
                        value={editQuantity[row.id] !== undefined ? editQuantity[row.id] : row.stockQuantity}
                        onChange={(e) => handleInputChange(row.id, e.target.value)}
                        className="quantity-input"
                      />
                      <button
                        onClick={() => handleQuantityChange(row)}
                        className="change-button"
                      >
                        Update
                      </button>
                    </div>
                  </td>
                  <td>
                    <button
                      onClick={() => setArchiveTarget(row)}
                      className="archive-button"
                    >
                      Archive
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 2}>
                    <div className="empty-table">No medicines found.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
        {archiveTarget && (
          <div className="modal-backdrop" role="presentation">
            <div className="archive-modal" role="dialog" aria-modal="true" aria-labelledby="archive-title">
              <h2 id="archive-title">Archive medicine?</h2>
              <p>{archiveTarget.name} will be removed from customer listings but kept in order history.</p>
              <div className="modal-actions">
                <button className="modal-secondary" onClick={() => setArchiveTarget(null)}>Cancel</button>
                <button className="modal-danger" onClick={() => handleDelete(archiveTarget)}>Archive</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
