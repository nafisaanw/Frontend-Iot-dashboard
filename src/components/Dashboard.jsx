import { useEffect, useRef, useState, useMemo } from "react";
import ReactGridLayout, { useContainerWidth } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "../App.css";
import defaultWidgets from "../data/widgets.json";
import WidgetRenderer from "./WidgetRenderer";
import WidgetBuilder from "./WidgetBuilder";
import socket from "../socket";
import {
  LayoutDashboard,
  Thermometer,
  ChartSpline,
  Settings,
  Bell,
  Search,
  Plus,
  X,
  Undo2,
} from "lucide-react";

const COLS = 12;
const ROW_HEIGHT = 30;
const GAP = 16;
const UNDO_TIMEOUT = 6000;

const DEFAULT_SIZE = {
  status: { w: 4, h: 3 },
  boolean: { w: 4, h: 3 },
  chart: { w: 8, h: 7 },
  gauge: { w: 4, h: 6 },
  map: { w: 6, h: 7 },
  image: { w: 6, h: 6 },
};

const INITIAL_LAYOUT = {
  temperature: { x: 0, y: 0, w: 4, h: 3 },
  humidity: { x: 4, y: 0, w: 4, h: 3 },
  pump: { x: 8, y: 0, w: 4, h: 3 },
  temperature_chart: { x: 0, y: 3, w: 8, h: 7 },
  temperature_gauge: { x: 0, y: 10, w: 8, h: 6 },
  device_map: { x: 8, y: 3, w: 4, h: 7 },
  camera: { x: 8, y: 10, w: 4, h: 6 },
  "ai-result": { x: 8, y: 16, w: 4, h: 6 },
};

const LAYOUT_STORAGE_KEY = "greeniot-dashboard-layout-v6";

const GRID_CONFIG = {
  cols: COLS,
  rowHeight: ROW_HEIGHT,
  margin: [GAP, GAP],
  containerPadding: [0, 0],
};

const DRAG_CONFIG = {
  enabled: true,
  cancel: ".no-drag",
};

const RESIZE_CONFIG = {
  enabled: true,
  handles: ["se"],
};

function buildDefaultLayout(widgetList) {
  return widgetList.map((widget, index) => {
    const preset = INITIAL_LAYOUT[widget.id];
    const size = DEFAULT_SIZE[widget.type] || { w: 4, h: 5 };

    return {
      i: widget.id,
      x: preset?.x ?? (index * 4) % COLS,
      y: preset?.y ?? Infinity,
      w: preset?.w ?? size.w,
      h: preset?.h ?? size.h,
      minW: 2,
      minH: 2,
    };
  });
}

function loadStoredLayout() {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Dashboard() {
  const { width, containerRef, mounted } = useContainerWidth();
  console.log("GRID WIDTH =", width);

  const [widgets, setWidgets] = useState(defaultWidgets);
  const [layout, setLayout] = useState(
    () => loadStoredLayout() || buildDefaultLayout(defaultWidgets)
  );

  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [runtimeError, setRuntimeError] = useState(null);

  useEffect(() => {
    const handleGlobalError = (event) => {
      setRuntimeError(event.error?.stack || event.message);
    };
    window.addEventListener("error", handleGlobalError);
    window.addEventListener("unhandledrejection", (event) => {
      setRuntimeError(event.reason?.stack || event.reason?.message || "Promise Rejection");
    });
    return () => {
      window.removeEventListener("error", handleGlobalError);
    };
  }, []);

  const [lastRemoved, setLastRemoved] = useState(null);
  const undoTimerRef = useRef(null);

  const [sensorData, setSensorData] = useState({
    temperature: 26.09,
    humidity: 68.67,
    pump: true,
    image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80",
    ai_image: "https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=400&q=80",
    ai_label: "Healthy Plant",
    ai_confidence: 98,
  });

  const [history, setHistory] = useState(() => {
    const data = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 3600 * 1000);
      data.push({
        time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        temperature: parseFloat((25 + Math.random() * 3).toFixed(1)),
        humidity: parseFloat((65 + Math.random() * 5).toFixed(1)),
      });
    }
    return data;
  });
  const [searchTerm, setSearchTerm] = useState("");

  const filteredWidgets = useMemo(() => {
    return widgets.filter((w) =>
      w.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [widgets, searchTerm]);

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) return { text: "Good Morning", icon: "☀️" };
    if (hour >= 12 && hour < 18) return { text: "Good Afternoon", icon: "🌤️" };
    return { text: "Good Night", icon: "🌙" };
  };

  const greeting = getGreeting();

  const deviceIds = [
    ...new Set(widgets.map((widget) => widget.deviceId).filter(Boolean)),
  ];

  useEffect(() => {
    deviceIds.forEach((deviceId) => {
      socket.emit("subscribe", { deviceId });
    });

    socket.on("device-data", (data) => {
      setSensorData((prev) => ({ ...prev, ...data }));

      setHistory((prev) => [
        ...prev.slice(-19),
        {
          time: new Date().toLocaleTimeString(),
          temperature: data.temperature,
          humidity: data.humidity,
        },
      ]);
    });

    return () => {
      deviceIds.forEach((deviceId) => {
        socket.emit("unsubscribe", { deviceId });
      });
      socket.off("device-data");
    };
  }, [widgets]);

  useEffect(() => {
    setLayout((prevLayout) => {
      const stillExists = prevLayout.filter((item) =>
        widgets.some((w) => w.id === item.i)
      );

      const existingIds = new Set(stillExists.map((item) => item.i));
      const newOnes = widgets.filter((w) => !existingIds.has(w.id));

      if (newOnes.length === 0) {
        return stillExists.length === prevLayout.length
          ? prevLayout
          : stillExists;
      }

      const maxY = stillExists.reduce(
        (max, item) => Math.max(max, item.y + item.h),
        0
      );

      const added = newOnes.map((widget, index) => {
        const size = DEFAULT_SIZE[widget.type] || { w: 4, h: 6 };
        return {
          i: widget.id,
          x: 0,
          y: maxY + index * size.h,
          w: size.w,
          h: size.h,
          minW: 2,
          minH: 3,
        };
      });

      return [...stillExists, ...added];
    });
  }, [widgets]);

  const handleLayoutChange = (newLayout) => {
    setLayout((prevLayout) => {
      const newLayoutMap = new Map(newLayout.map((item) => [item.i, item]));
      
      const updatedLayout = prevLayout.map((item) => {
        if (newLayoutMap.has(item.i)) {
          return { ...item, ...newLayoutMap.get(item.i) };
        }
        return item;
      });
      
      const prevKeys = new Set(prevLayout.map((item) => item.i));
      const brandNew = newLayout.filter((item) => !prevKeys.has(item.i));
      
      const finalLayout = [...updatedLayout, ...brandNew];
      
      try {
        localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(finalLayout));
      } catch {
      }
      
      return finalLayout;
    });
  };

  const handleAddWidget = (newWidget) => {
    setWidgets((prev) => [...prev, newWidget]);
  };

  const handleRemoveWidget = (widgetId) => {
    const widgetToRemove = widgets.find((w) => w.id === widgetId);
    const layoutToRemove = layout.find((l) => l.i === widgetId);

    if (!widgetToRemove) return;

    setWidgets((prev) => prev.filter((w) => w.id !== widgetId));

    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);

    setLastRemoved({ widget: widgetToRemove, layoutItem: layoutToRemove });

    undoTimerRef.current = setTimeout(() => {
      setLastRemoved(null);
    }, UNDO_TIMEOUT);
  };

  const handleUndoRemove = () => {
    if (!lastRemoved) return;

    setWidgets((prev) => [...prev, lastRemoved.widget]);

    if (lastRemoved.layoutItem) {
      setLayout((prev) => [...prev, lastRemoved.layoutItem]);
    }

    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setLastRemoved(null);
  };

  const handleRestoreDefaults = () => {
    const missing = defaultWidgets.filter(
      (dw) => !widgets.some((w) => w.id === dw.id)
    );
    if (missing.length === 0) return;

    setWidgets((prev) => [...prev, ...missing]);
    setLayout((prev) => {
      const restoredLayouts = buildDefaultLayout(missing);
      return [...prev, ...restoredLayouts];
    });
  };

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const visibleLayout = useMemo(() => {
    return layout.filter((item) =>
      filteredWidgets.some((w) => w.id === item.i)
    );
  }, [layout, filteredWidgets]);

useEffect(() => {
  localStorage.removeItem("greeniot-dashboard-layout");
}, []);

  return (
    <div className="app-layout">
      {runtimeError && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background: "rgba(0,0,0,0.9)",
          color: "red",
          padding: 30,
          zIndex: 99999,
          overflow: "auto",
          fontFamily: "monospace"
        }}>
          <h2>🚨 Runtime Error Detected!</h2>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 14 }}>{runtimeError}</pre>
          <button 
            onClick={() => setRuntimeError(null)} 
            style={{ padding: "10px 20px", background: "white", color: "black", border: "none", borderRadius: 5, cursor: "pointer", marginTop: 20 }}
          >
            Close Overlay
          </button>
        </div>
      )}
      <aside className="sidebar">
        <div className="logo">🌿 GreenIoT</div>

        <nav>
          <a className="active">
            <LayoutDashboard size={20} />
            Dashboard
          </a>
          <a>
            <Thermometer size={20} />
            Sensors
          </a>
          <a>
            <ChartSpline size={20} />
            Analytics
          </a>
          <a>
            <Settings size={20} />
            Settings
          </a>
        </nav>
      </aside>

      <main className="dashboard">
        <div className="topbar">
          <div>
            <p className="hello">🌿 Smart Greenhouse</p>
            <h1>IoT Dashboard</h1>
            <span>Real-time Monitoring System</span>
          </div>

          <div className="header-right">
            <div className="search-box">
              <Search size={18} />
              <input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Bell size={22} />

            <div className="profile">
              <div className="avatar">N</div>
            </div>
          </div>
        </div>

        <div className="hero-card">
          <div>
            <h2>
              {greeting.text} {greeting.icon}
            </h2>
            <p>Monitor your greenhouse anytime with real-time sensor data.</p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => setIsBuilderOpen(true)}>
              <Plus size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
              Tambah Widget
            </button>
            
            {widgets.length < defaultWidgets.length && (
              <button 
                type="button" 
                onClick={handleRestoreDefaults} 
                className="no-drag"
                style={{ background: "#FFF8D7", color: "var(--text)" }}
              >
                <Undo2 size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
                Restore Default
              </button>
            )}
          </div>
        </div>

        <div ref={containerRef} className="dashboard-grid-container">
          {mounted && (
            <ReactGridLayout
              className="dashboard-grid-layout"
              layout={visibleLayout}
              gridConfig={GRID_CONFIG}
              dragConfig={DRAG_CONFIG}
              resizeConfig={RESIZE_CONFIG}
              width={width}
              onDragStop={handleLayoutChange}
              onResizeStop={handleLayoutChange}
            >
  {filteredWidgets.map((widget) => (
    <div key={widget.id} className="grid-item-wrapper">
      <button
        type="button"
        className="grid-item-remove no-drag"
        onClick={() => handleRemoveWidget(widget.id)}
        aria-label={`Hapus ${widget.title}`}
      >
        <X size={14} />
      </button>

      <WidgetRenderer
        widget={widget}
        sensorData={sensorData}
        history={history}
      />
    </div>
  ))}
</ReactGridLayout>
          )}
        </div>
      </main>

      {isBuilderOpen && (
        <WidgetBuilder
          onAddWidget={handleAddWidget}
          onClose={() => setIsBuilderOpen(false)}
        />
      )}

      {lastRemoved && (
        <div className="undo-toast">
          <span>"{lastRemoved.widget.title}" dihapus.</span>
          <button type="button" onClick={handleUndoRemove}>
            <Undo2 size={14} />
            Urungkan
          </button>
        </div>
      )}
    </div>
  );
}

export default Dashboard;