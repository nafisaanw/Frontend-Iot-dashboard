function StatusWidget({ title, value, unit }) {
  return (
    <div className="widget status-card">

      <div className="card-header">
        <h3>{title}</h3>
        <span className="icon">🌡️</span>
      </div>

      <div className="status-value">
        {value}
        <span>{unit}</span>
      </div>

      <div className="status-badge">
        Normal
      </div>

    </div>
  );
}

export default StatusWidget;