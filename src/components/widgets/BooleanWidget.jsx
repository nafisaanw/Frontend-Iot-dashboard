function BooleanWidget({ title, value }) {
  return (
    <div className="widget boolean-card">

      <div className="card-header">
        <h3>{title}</h3>
        <span className="icon">
          {value ? "💧" : "⚪"}
        </span>
      </div>

      <div className={`boolean-status ${value ? "on" : "off"}`}>
        {value ? "Pump ON" : "Pump OFF"}
      </div>

    </div>
  );
}

export default BooleanWidget;