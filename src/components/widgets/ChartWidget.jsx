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

      <div className="card-header" style={{ marginBottom: 12 }}>
        <h3>{title}</h3>
        <span className="icon">📈</span>
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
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
                fill:"#fff78d"
              }}
              activeDot={{
                r:8
              }}
            />

          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="chart-unit" style={{ marginTop: 8 }}>
        Unit : {unit}
      </p>

    </div>
  );
}

export default ChartWidget;