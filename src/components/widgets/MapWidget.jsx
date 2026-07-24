import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    const container = map.getContainer();
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(container);

    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
    };
  }, [map]);

  return null;
}

export default function MapWidget({ title, latitude, longitude }) {
  const position = [latitude ?? -6.914744, longitude ?? 107.60981];

  return (
    <div className="widget map-widget">
      <h3>{title}</h3>

      <MapContainer
        center={position}
        zoom={15}
        scrollWheelZoom={false}
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "16px",
        }}
      >
        <MapResizeHandler />

        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={position}>
          <Popup>
            Device Location
            <br />
            {position[0].toFixed(6)}, {position[1].toFixed(6)}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}