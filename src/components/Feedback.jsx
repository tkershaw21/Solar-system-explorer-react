export default function Feedback({ kind = "", children }) {
  return (
    <div className={`feedback ${kind}`} role={kind === "error" ? "alert" : "status"} aria-atomic="true">
      {children && kind === "loading" && <span className="spinner" aria-hidden="true" />}
      {children}
    </div>
  );
}
