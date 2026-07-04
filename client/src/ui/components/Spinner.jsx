export function Spinner({ center = false }) {
  const spinner = <span className="wa-spinner" />;
  if (!center) return spinner;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        width: "100%",
      }}
    >
      {spinner}
    </div>
  );
}
