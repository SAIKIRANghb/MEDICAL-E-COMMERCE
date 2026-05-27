import React, { useEffect, useState } from "react";
import "./datatable.css";
import SellerSidebar from "../Components/SellerSidebar";
import { listAdminProductsPage } from "../sellerApi";

const columns = [
  { field: "sku", headerName: "SKU" },
  { field: "name", headerName: "Medicine Name" },
  { field: "category", headerName: "Category" },
  { field: "price", headerName: "Price" },
  { field: "stockQuantity", headerName: "Quantity" },
  { field: "status", headerName: "Status" },
];

export default function YourInventory() {
  const [rows, setRows] = useState([]);
  const [sortConfig, setSortConfig] = useState(null);
  const [error, setError] = useState("");
  const [pageInfo, setPageInfo] = useState({
    page: 0,
    size: 10,
    totalPages: 0,
    totalElements: 0,
  });

  const loadProducts = async (nextPage = pageInfo.page) => {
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
      setError(err.message || "Unable to load inventory");
    }
  };

  useEffect(() => {
    loadProducts(0);
  }, []);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig?.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });

    const sortedRows = [...rows].sort((a, b) => {
      if (a[key] < b[key]) {
        return direction === 'ascending' ? -1 : 1;
      }
      if (a[key] > b[key]) {
        return direction === 'ascending' ? 1 : -1;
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
            <h1>Your inventory</h1>
          </div>
        </div>
        {error && <div className="table-alert">{error}</div>}
        <div className="simple-table">
          <div className="pagination-bar">
            <span>Total medicines: {pageInfo.totalElements}</span>
            <button disabled={pageInfo.page === 0} onClick={() => loadProducts(pageInfo.page - 1)}>
              Prev
            </button>
            <span>Page {pageInfo.totalPages === 0 ? 0 : pageInfo.page + 1} of {pageInfo.totalPages}</span>
            <button disabled={pageInfo.page + 1 >= pageInfo.totalPages} onClick={() => loadProducts(pageInfo.page + 1)}>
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
                      sortConfig.direction === 'ascending' ? ' ^' : ' v'
                    ) : null}
                  </th>
                ))}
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
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length}>
                    <div className="empty-table">No medicines found.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  );
}
