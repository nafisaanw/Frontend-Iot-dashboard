function ImageWidget({ title }) {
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

      <p>Menunggu hasil AI...</p>
    </div>
  );
}

export default ImageWidget;