/* type: "code" | "python" | "db" | "html" */
export default function TrailIcon({ type }) {
  if (type === "python")
    return (
      <svg viewBox="0 0 48 48" width="54" height="54" aria-hidden="true">
        <path d="M23 4c-9 0-8.5 4-8.5 4v5H24v2H11S4 14.5 4 24s6 9 6 9h4v-5s-.5-6 6-6h9s6 .1 6-5.5V10S36 4 23 4z" fill="#3d7ab8" />
        <path d="M25 44c9 0 8.5-4 8.5-4v-5H24v-2h13s7 .5 7-9-6-9-6-9h-4v5s.5 6-6 6H19s-6-.1-6 5.5V38S12 44 25 44z" fill="#f5c842" />
        <circle cx="18" cy="9" r="1.8" fill="#fff" />
        <circle cx="30" cy="39" r="1.8" fill="#fff" />
      </svg>
    );
  if (type === "db")
    return (
      <svg viewBox="0 0 48 48" width="54" height="54" aria-hidden="true">
        <ellipse cx="24" cy="11" rx="15" ry="6" fill="#4aa8ff" />
        <path d="M9 11v10c0 3.3 6.7 6 15 6s15-2.7 15-6V11c0 3.3-6.7 6-15 6S9 14.3 9 11z" fill="#2f86e0" />
        <path d="M9 23v10c0 3.3 6.7 6 15 6s15-2.7 15-6V23c0 3.3-6.7 6-15 6S9 26.3 9 23z" fill="#2a74c9" />
      </svg>
    );
  if (type === "html")
    return (
      <svg viewBox="0 0 48 48" width="54" height="54" aria-hidden="true">
        <path d="M7 5h34l-3 33-14 5-14-5z" fill="#e44d26" />
        <path d="M24 8v32.6l11.4-3.9L38 8z" fill="#f16529" />
        <text x="24" y="30" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff" fontFamily="Poppins, sans-serif">5</text>
      </svg>
    );
  return <span className="nt-trail__glyph">&lt;/&gt;</span>;
}
