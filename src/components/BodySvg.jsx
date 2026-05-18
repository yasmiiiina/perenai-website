function getStatusColor(value, { warningMin, criticalMin }) {
  if (value < criticalMin) return "var(--status-critical)";
  if (value < warningMin) return "var(--status-warning)";
  return "var(--status-ok)";
}

export function BodySvg({ latest }) {
  if (!latest) {
    return (
      <div className="rounded-[14px] p-4 bg-[var(--color-panel-bg)] border border-[var(--color-panel-border)] text-[var(--color-panel-text)]">
        No body data yet.
      </div>
    );
  }

  const headColor = getStatusColor(latest.oxygen, { warningMin: 94, criticalMin: 90 });
  const armsColor = getStatusColor(latest.muscle_load, { warningMin: 45, criticalMin: 30 });
  const torsoColor = getStatusColor(latest.heart_rate, { warningMin: 60, criticalMin: 40 });
  const legsColor = getStatusColor(latest.mobility, { warningMin: 55, criticalMin: 35 });

  return (
    <div className="rounded-[14px] p-4 bg-[var(--color-panel-bg)] border border-[var(--color-panel-border)] text-[var(--color-panel-text)]">
      <h3>Body Status Map</h3>
      <svg viewBox="0 0 200 360" className="w-full max-h-[380px]" role="img" aria-label="Human body status">
        <circle id="head" cx="100" cy="40" r="25" fill={headColor} />
        <rect id="torso" x="70" y="70" width="60" height="110" rx="12" fill={torsoColor} />
        <g id="arms">
          <rect x="35" y="80" width="30" height="90" rx="10" fill={armsColor} />
          <rect x="135" y="80" width="30" height="90" rx="10" fill={armsColor} />
        </g>
        <g id="legs">
          <rect x="75" y="185" width="20" height="130" rx="10" fill={legsColor} />
          <rect x="105" y="185" width="20" height="130" rx="10" fill={legsColor} />
        </g>
      </svg>
      <p className="text-[0.85rem] text-[var(--color-text-soft)]">Green: normal · Yellow: warning · Red: critical</p>
    </div>
  );
}
