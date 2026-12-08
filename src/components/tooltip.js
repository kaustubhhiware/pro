import React, { useRef } from 'react';
import './tooltip.css';

let tooltipCount = 0;

export const Tooltip = ({ text, placement = 'top', children }) => {
  const id = useRef(null);
  if (id.current === null) {
    id.current = `tooltip-${++tooltipCount}`;
  }

  return (
    <span className={`tip tip-${placement}`}>
      {React.cloneElement(React.Children.only(children), { 'aria-describedby': id.current })}
      <span role="tooltip" id={id.current} className="tip-text">{text}</span>
    </span>
  );
};

export default Tooltip;
