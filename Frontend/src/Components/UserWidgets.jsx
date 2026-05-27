/* eslint-disable react/prop-types */
import "./userWidgets.css";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
const UserWidgets = ({name,count,see,icon}) => {
  return (
    <div className="user-widget">
      <div className="user-widget-left">
        <span className="title">{name}</span>
        <span className="counter"> {count} </span>
        <span className="link"> {see}</span>
      </div>
      <div className="user-widget-right">
        <div className="percentage">
            <KeyboardArrowUpIcon />
            200 %
        </div>
        <span className="icon" > {icon}</span>
      </div>
    </div>
  );
};

export default UserWidgets;


