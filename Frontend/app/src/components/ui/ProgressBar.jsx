export default function ProgressBar({ value, gradient = false, label }) {
  return (
    <div className={`nt-bar${gradient ? " nt-bar--grad" : ""}`} role="progressbar"
      aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
