export default function Field({ label, id, help, multiline = false, children, ...props }) {
  const Control = multiline ? "textarea" : "input";
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children || <Control id={id} aria-describedby={help ? `${id}-help` : undefined} {...props} />}
      {help && <small id={`${id}-help`}>{help}</small>}
    </div>
  );
}
