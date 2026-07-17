import { Link } from "react-router-dom";
import "./Button.css";

/**
 * Reusable button. Renders a <Link> when `to` is provided,
 * otherwise a regular <button>.
 */
function Button({
  children,
  to,
  onClick,
  type = "button",
  variant = "primary",
  size = "md",
  disabled = false,
  className = "",
}) {
  const classes = `btn btn--${variant} btn--${size} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export default Button;
