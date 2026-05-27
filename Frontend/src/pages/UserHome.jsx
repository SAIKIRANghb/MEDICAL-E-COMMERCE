import "./userHome.css";

import BloodtypeSharpIcon from "@mui/icons-material/BloodtypeSharp";
import MedicalInformationSharpIcon from "@mui/icons-material/MedicalInformationSharp";
import PersonAddAltSharpIcon from "@mui/icons-material/PersonAddAltSharp";
import Sidebar from "../Components/UserSidebar.jsx";

import { Link } from "react-router-dom";
import Widgets from "../Components/UserWidgets.jsx";
import { useEffect, useState } from "react";
import { apiFetch } from "../api.js";

export default function UserHome() {
  const [orderCount, setOrderCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [profileName, setProfileName] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [orders, profile] = await Promise.all([
          apiFetch('/orders?page=0&size=1'),
          apiFetch('/users/me'),
        ]);
        setOrderCount(orders.totalElements || 0);
        setProfileName(profile.name || '');
        const reviews = await apiFetch(`/reviews/user/${profile.id}?page=0&size=1`);
        setReviewCount(reviews.totalElements || 0);
      } catch {
        setOrderCount(0);
        setReviewCount(0);
      }
    };
    loadDashboard();
  }, []);

  return (
    <div className="user-dashboard">
      <Sidebar />
      <div className="user-dashboard-container">
        <div className="dashboard-title">
          <h2>{profileName ? `Welcome, ${profileName}` : 'Your Dashboard'}</h2>
          <p>Track orders, reviews, and account details.</p>
        </div>
        <div className="user-dashboard-widgets">
          <Link to={"/userInventory"}>
            <Widgets
              name="Past Orders"
              count={orderCount}
              see="View order history"
              icon={<BloodtypeSharpIcon />}
            />
          </Link>
          <Link to={"/cart"}>
            <Widgets
              name="Your Reviews"
              count={reviewCount}
              see="Reviews submitted"
              icon={<MedicalInformationSharpIcon />}
            />
          </Link>
          <Link to={"/userUpdatedetails"}>
            <Widgets
              name="Addresses"
              count={"Address"}
              see="Manage delivery addresses"
              icon={<PersonAddAltSharpIcon />}
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
