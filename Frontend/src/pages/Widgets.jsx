/* eslint-disable react/prop-types */
import "./widgets.css";

const Widgets = ({ name, count, see, icon }) => {
  return (
    <div className="admin-widget">
      <div className="admin-widget-left">
        <span className="title">{name}</span>
        <span className="counter">{count}</span>
        {see && <span className="link">{see}</span>}
      </div>
      <div className="admin-widget-right">
        <span className="icon">{icon}</span>
      </div>
    </div>
  );
};

export default Widgets;



