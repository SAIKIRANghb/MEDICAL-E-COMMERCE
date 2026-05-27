import "./userSidebar.css";
import DashboardIcon from "@mui/icons-material/Dashboard";
import BloodtypeSharpIcon from "@mui/icons-material/BloodtypeSharp";
import PersonAddAltSharpIcon from "@mui/icons-material/PersonAddAltSharp";
import { Link } from "react-router-dom";

const UserSidebar = () => { 
  return (
    <div className="user-sidebar">
      <div className="top">
        <span className="logo">Epharmacy</span>
      </div>
      <hr />
      <div className="center">
        <ul>
          <p className="title">MAIN</p>
          <Link to={"/userDashboard"}>
            <li>
              <DashboardIcon className="icon" />
              <span>Dashboard</span>
            </li>
          </Link>
          <p className="title">LISTS</p>
          <Link to="/userInventory">
            <li>
              <BloodtypeSharpIcon className="icon" />
              <span>Past order</span>
            </li>
          </Link>
          <Link to={"/userUpdatedetails"}>
            <li>
              <PersonAddAltSharpIcon className="icon" />
              <span>Addresses</span>
            </li>
          </Link>
        </ul>
      </div>
    </div>
  );
};
export default UserSidebar;
