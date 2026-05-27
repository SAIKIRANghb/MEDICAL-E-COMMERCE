import "./sellerSidebar.css";
import DashboardIcon from "@mui/icons-material/Dashboard";
import BloodtypeSharpIcon from "@mui/icons-material/BloodtypeSharp";
import MedicalInformationSharpIcon from "@mui/icons-material/MedicalInformationSharp";
import LogoutSharpIcon from "@mui/icons-material/LogoutSharp";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SellerContextData } from "../SellerContext";
import { clearSellerSession } from "../sellerApi";

const SellerSidebar = () => {
  const location = useLocation(); // Get the current location
  const navigate = useNavigate();
  const { setSellerData } = useContext(SellerContextData);
  const [activeLink, setActiveLink] = useState(location.pathname); // Set initial active link based on the current path

  // Handle navigation and active state change
  const handleLinkClick = (path) => {
    setActiveLink(path); // Update active link state
  };

  const logout = () => {
    clearSellerSession();
    setSellerData(null);
    navigate("/sellerLogin");
  };

  return (
    <div className="sidebar">
      <div className="top">
        <Link to="/" onClick={() => handleLinkClick("/")}>
          <span className="logo">Epharmacy</span>
        </Link>
      </div>
      <hr />
      <div className="center">
        <ul>
          <p className="title">MAIN</p>
          <Link to="/dashboard" onClick={() => handleLinkClick("/dashboard")}>
            <li className={activeLink === "/dashboard" ? "active" : ""}>
              <DashboardIcon className="icon" />
              <span>Dashboard</span>
            </li>
          </Link>

          <p className="title">LISTS</p>
          <Link
            to="/inventory"
            onClick={() => handleLinkClick("/inventory")}
          >
            <li className={activeLink === "/inventory" ? "active" : ""}>
              <BloodtypeSharpIcon className="icon" />
              <span>Your Inventory</span>
            </li>
          </Link>

          <Link
            to="/sellerAddMedicine"
            onClick={() => handleLinkClick("/sellerAddMedicine")}
          >
            <li className={activeLink === "/sellerAddMedicine" ? "active" : ""}>
              <AddCircleOutlineIcon className="icon" />
              <span>Add Medicine</span>
            </li>
          </Link>

          <Link
            to="/updateMedicine"
            onClick={() => handleLinkClick("/updateMedicine")}
          >
            <li className={activeLink === "/updateMedicine" ? "active" : ""}>
              <MedicalInformationSharpIcon className="icon" />
              <span>Manage Medicine</span>
            </li>
          </Link>

          <p className="title">ACCOUNT</p>

          <li
            className={activeLink === "/logout" ? "active" : ""}
            onClick={() => {
              handleLinkClick("/logout");
              logout();
            }}
          >
            <LogoutSharpIcon className="icon" />
            <span>Logout</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SellerSidebar;
