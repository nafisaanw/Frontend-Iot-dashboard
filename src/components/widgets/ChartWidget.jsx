import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

function ChartWidget({ title, data, dataKey, unit }) {
  return (
    <div className="widget chart-card">

      <div className="card-header">
        <h3>{title}</h3>
        <span className="icon">📈</span>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>

          <CartesianGrid
            stroke="#ECE8D6"
            strokeDasharray="4 4"
          />

          <XAxis
            dataKey="time"
            tick={{ fill: "#847760", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            tick={{ fill: "#847760", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            contentStyle={{
              borderRadius: "18px",
              border: "none",
              boxShadow: "0 10px 25px rgba(0,0,0,.08)"
            }}
          />

          <Line
            type="monotone"
            dataKey={dataKey}
            stroke="#AEB7FF"
            strokeWidth={4}
            dot={{
              r:5,
              fill:"#C2B500"
            }}
            activeDot={{
              r:8
            }}
          />

        </LineChart>
      </ResponsiveContainer>

      <p className="chart-unit">
        Unit : {unit}
      </p>

    </div>
  );
}

export default ChartWidget;