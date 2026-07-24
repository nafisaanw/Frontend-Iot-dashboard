import ReactSpeedometer from "react-d3-speedometer";

function GaugeWidget({ title, value, unit }) {
  const numericValue = typeof value === "number" ? value : parseFloat(value) || 0;

  return (
    <div className="widget gauge-card">
      <div className="card-header">
        <h3>{title}</h3>
        <span className="icon">🌡️</span>
      </div>

      <ReactSpeedometer
        value={numericValue}
        minValue={0}
        maxValue={50}
        width={240}
        height={150}
        needleHeightRatio={0.8}
        ringWidth={20}
        segments={5}
        valueTextFontSize="20px"
        needleColor="#352900"
        textColor="#352900"
        startColor="#AEB7FF"
        endColor="#C2B500"
        currentValueText={`${numericValue} ${unit || ""}`}
      />
    </div>
  );
}

export default GaugeWidget;
