function MapWidget({ title }) {
  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: "10px",
        padding: "20px",
        marginTop: "20px"
      }}
    >
      <h3>{title}</h3>

      <p>Leaflet Map akan ditampilkan di sini.</p>
    </div>
  );
}

export default MapWidget;