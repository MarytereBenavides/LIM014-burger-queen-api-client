export const Loading = ({ what }) => <p className="state" role="status">Loading {what}…</p>;

export const Problem = ({ children }) => <p className="state state--error" role="alert">{children}</p>;

export const Empty = ({ title, children }) => (
  <div className="state">
    <h2>{title}</h2>
    <p>{children}</p>
  </div>
);
