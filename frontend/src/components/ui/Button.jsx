import "./Button.css";
import "../loading/Loading.css";

function Button({
  children,
  as: Component = "button",
  variant = "primary",
  size = "",
  type = "button",
  className = "",
  loading = false,
  disabled = false,
  ...props
}) {
  return (
    <Component
      className={`app-btn ${variant} ${size} ${className}`}
      {...(Component === "button"
        ? {
            type,
            disabled: disabled || loading,
            "aria-busy": loading || undefined,
          }
        : {})}
      {...props}
    >
      {loading && <span className="ame-inline-spinner" aria-hidden="true" />}{loading ? (typeof children === "string" && children.endsWith("...") ? children : "Loading...") : children}
    </Component>
  );
}

export default Button;
