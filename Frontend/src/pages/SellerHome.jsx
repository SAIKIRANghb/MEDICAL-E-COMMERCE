import "./sellerHome.css";

import BloodtypeSharpIcon from "@mui/icons-material/BloodtypeSharp";
import MedicalInformationSharpIcon from "@mui/icons-material/MedicalInformationSharp";
import PersonAddAltSharpIcon from "@mui/icons-material/PersonAddAltSharp";
import PaymentsIcon from "@mui/icons-material/Payments";
import SellerSidebar from "../Components/SellerSidebar.jsx";
import Widgets from "./Widgets.jsx";
import { useEffect, useState } from "react";
import { getAdminDashboard } from "../sellerApi";

const CHART_COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0891b2"];

export default function SellerHome() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    productCount: 0,
    orderCount: 0,
    reviewCount: 0,
    paymentCount: 0,
    totalRevenue: 0,
    productsByStatus: {},
    ordersByStatus: {},
    paymentsByStatus: {},
    reviewsByRating: {},
  });

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getAdminDashboard();
        setStats({
          productCount: data.productCount || 0,
          orderCount: data.orderCount || 0,
          reviewCount: data.reviewCount || 0,
          paymentCount: data.paymentCount || 0,
          totalRevenue: Number(data.totalRevenue || 0),
          productsByStatus: data.productsByStatus || {},
          ordersByStatus: data.ordersByStatus || {},
          paymentsByStatus: data.paymentsByStatus || {},
          reviewsByRating: data.reviewsByRating || {},
        });
      } catch (err) {
        setError(err.message || "Unable to load dashboard");
        setStats({
          productCount: 0,
          orderCount: 0,
          reviewCount: 0,
          paymentCount: 0,
          totalRevenue: 0,
          productsByStatus: {},
          ordersByStatus: {},
          paymentsByStatus: {},
          reviewsByRating: {},
        });
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const PieChart = ({ title, data }) => {
    const entries = Object.entries(data);
    const total = entries.reduce((sum, [, value]) => sum + value, 0);
    let offset = 0;
    const gradient = entries.length === 0 || total === 0
      ? "#e5e7eb 0deg 360deg"
      : entries.map(([, value], index) => {
          const start = offset;
          const degrees = (value / total) * 360;
          offset += degrees;
          return `${CHART_COLORS[index % CHART_COLORS.length]} ${start}deg ${offset}deg`;
        }).join(", ");

    return (
      <div className="chart-panel">
        <h3>{title}</h3>
        {entries.length === 0 || total === 0 ? (
          <div className="empty-chart">No data available</div>
        ) : (
          <div className="pie-chart-layout">
            <div
              className="pie-chart"
              style={{ background: `conic-gradient(${gradient})` }}
              aria-label={`${title} pie chart`}
            >
              <span>{total}</span>
            </div>
            <div className="pie-legend">
              {entries.map(([label, value], index) => (
                <div className="pie-legend-row" key={label}>
                  <span className="legend-dot" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="admin-dashboard">
      <SellerSidebar />
      <div className="admin-dashboard-container">
        <div className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">Admin dashboard</p>
            <h1>Store overview</h1>
          </div>
          <span className="dashboard-status">{loading ? "Loading..." : "Live data"}</span>
        </div>
        {error && <div className="dashboard-alert">{error}</div>}
        <div className="admin-dashboard-widgets">
          <Widgets name="Inventory" count={stats.productCount} see="Total medicines" icon={<BloodtypeSharpIcon />} />
          <Widgets name="Orders" count={stats.orderCount} see="Total orders" icon={<MedicalInformationSharpIcon />} />
          <Widgets name="Reviews" count={stats.reviewCount} see="Total reviews" icon={<PersonAddAltSharpIcon />} />
          <Widgets name="Revenue" count={`Rs ${stats.totalRevenue.toFixed(2)}`} see={`${stats.paymentCount} payments`} icon={<PaymentsIcon />} />
        </div>
        <div className="section-heading">
          <h2>Analytics</h2>
          <p>Current distribution across store activity.</p>
        </div>
        <div className="charts">
          <PieChart title="Products By Status" data={stats.productsByStatus} />
          <PieChart title="Orders By Status" data={stats.ordersByStatus} />
          <PieChart title="Payments By Status" data={stats.paymentsByStatus} />
          <PieChart title="Reviews By Rating" data={stats.reviewsByRating} />
        </div>
      </div>
    </div>
  );
}
