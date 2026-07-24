import { useState } from "react";
import { X, ArrowLeft, Plus } from "lucide-react";
import schemas from "../data/widget-schemas.json";

function setDeep(obj, path, value) {
  const keys = path.split(".");
  const result = { ...obj };
  let cursor = result;

  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      cursor[key] = value;
    } else {
      cursor[key] = { ...(cursor[key] || {}) };
      cursor = cursor[key];
    }
  });

  return result;
}

function slugify(text, fallback) {
  const base = (text || fallback || "widget")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return `${base || "widget"}-${Date.now().toString(36)}`;
}

function WidgetBuilder({ onAddWidget, onClose }) {
  const [step, setStep] = useState("pick");
  const [selectedSchema, setSelectedSchema] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [error, setError] = useState("");

  const handleSelectTemplate = (schema) => {
    setSelectedSchema(schema);
    setFormValues({});
    setError("");
    setStep("form");
  };

  const handleFieldChange = (key, value) => {
    setFormValues((prev) => setDeep(prev, key, value));
  };

  const getFieldValue = (key) => {
    return key.split(".").reduce((acc, k) => acc?.[k], formValues) ?? "";
  };

  const handleBack = () => {
    setStep("pick");
    setSelectedSchema(null);
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const missingRequired = selectedSchema.fields.some(
      (field) => field.required !== false && !getFieldValue(field.key)
    );

    if (missingRequired) {
      setError("Mohon lengkapi semua field yang wajib diisi.");
      return;
    }

    const newWidget = {
      id: slugify(formValues.title, selectedSchema.type),
      type: selectedSchema.type,
      title: formValues.title,
      deviceId: formValues.deviceId,
      ...formValues,
    };

    onAddWidget(newWidget);
    onClose();
  };

  return (
    <div className="widget-builder-overlay" onClick={onClose}>
      <div
        className="widget-builder-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="widget-builder-header">
          {step === "form" ? (
            <button
              type="button"
              className="wb-icon-btn"
              onClick={handleBack}
              aria-label="Kembali"
            >
              <ArrowLeft size={18} />
            </button>
          ) : (
            <span />
          )}

          <h3>
            {step === "pick" ? "Pilih Template Widget" : `Tambah ${selectedSchema.label}`}
          </h3>

          <button
            type="button"
            className="wb-icon-btn"
            onClick={onClose}
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        {step === "pick" && (
          <div className="widget-template-grid">
            {schemas.map((schema) => (
              <button
                type="button"
                key={schema.type}
                className="widget-template-card"
                onClick={() => handleSelectTemplate(schema)}
              >
                <span className="wt-icon">{schema.icon}</span>
                <span className="wt-label">{schema.label}</span>
                <span className="wt-desc">{schema.description}</span>
              </button>
            ))}
          </div>
        )}

        {step === "form" && (
          <form className="widget-builder-form" onSubmit={handleSubmit}>
            {selectedSchema.fields.map((field) => (
              <label key={field.key} className="wb-field">
                <span>
                  {field.label}
                  {field.required === false ? " (opsional)" : ""}
                </span>
                <input
                  type={field.type || "text"}
                  placeholder={field.placeholder}
                  value={getFieldValue(field.key)}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                />
              </label>
            ))}

            {error && <p className="wb-error">{error}</p>}

            <button type="submit" className="wb-submit-btn">
              <Plus size={18} />
              Tambah Widget
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default WidgetBuilder;