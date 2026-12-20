import { Link } from "react-router-dom";
import "./Button.css";

export default function Button({ to, variant = "primary", className = "", children, ...props }) {
  const styles = "button " + variant + " " + className;
  return to ? (
    <Link to={to} className={styles} {...props}>
      {children}
    </Link>
  ) : (
    <button className={styles} type="button" {...props}>
      {children}
    </button>
  );
}

export function IconButton({ label, children, className = "", ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={"icon-btn " + className}
      {...props}
    >
      {children}
    </button>
  );
}
