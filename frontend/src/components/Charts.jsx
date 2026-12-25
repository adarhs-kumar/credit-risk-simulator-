export function DonutChart({ approved, review, rejected }) {
  const total = approved + review + rejected || 1;
  const segments = [
    { value: approved, color: "#22c55e", label: "Approve" },
    { value: review, color: "#f59e0b", label: "Review" },
    { value: rejected, color: "#ef4444", label: "Reject" },
  ];

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 120 120" className="donut-svg">
        <g transform="rotate(-90 60 60)">
          {segments.map((seg) => {
            const fraction = seg.value / total;
            const dash = fraction * circumference;
            const el = (
              <circle
                key={seg.label}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offsetAcc}
              />
            );
            offsetAcc += dash;
            return el;
          })}
        </g>
        <text x="60" y="65" textAnchor="middle" className="donut-center-text">
          {total}
        </text>
      </svg>
      <div className="donut-legend">
        {segments.map((seg) => (
          <span key={seg.label}>
            <i style={{ background: seg.color }} /> {seg.label} ({seg.value})
          </span>
        ))}
      </div>
    </div>
  );
}

export function ScatterPlot({ points }) {
  if (!points || points.length === 0) return null;

  const width = 480;
  const height = 260;
  const padding = 40;

  const maxAmnt = Math.max(...points.map((p) => p.loan_amnt));
  const colorFor = (rec) =>
    rec === "Approve" ? "#22c55e" : rec === "Review" ? "#f59e0b" : "#ef4444";

  const xScale = (amnt) =>
    padding + (amnt / maxAmnt) * (width - 2 * padding);
  const yScale = (prob) => height - padding - prob * (height - 2 * padding);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="scatter-svg">
      {/* axes */}
      <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#cfe8d8" />
      <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#cfe8d8" />
      <text x={width / 2} y={height - 8} textAnchor="middle" className="axis-label">
        Loan Amount ($)
      </text>
      <text
        x={-height / 2}
        y={14}
        textAnchor="middle"
        transform="rotate(-90)"
        className="axis-label"
      >
        Default Probability
      </text>

      {points.map((p, i) => (
        <circle
          key={i}
          cx={xScale(p.loan_amnt)}
          cy={yScale(p.default_probability)}
          r="4"
          fill={colorFor(p.recommendation)}
          fillOpacity="0.75"
        />
      ))}
    </svg>
  );
}
