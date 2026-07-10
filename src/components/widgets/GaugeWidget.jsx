import ReactSpeedometer from "react-d3-speedometer";

function GaugeWidget({ title, value, unit }) {

  return (

    <div className="widget gauge-card">

      <div className="card-header">

        <h3>{title}</h3>

        <span className="icon">
          🌡️
        </span>

      </div>

      <ReactSpeedometer
        value={value}
        minValue={0}
        maxValue={50}

        needleHeightRatio={0.8}

        ringWidth={30}

        segments={5}

        valueTextFontSize="24px"

        needleColor="#352900"

        textColor="#352900"

        startColor="#AEB7FF"

        endColor="#C2B500"

      />

      <div className="gauge-value">

        {value}

        <span>{unit}</span>

      </div>

    </div>

  );

}

export default GaugeWidget;