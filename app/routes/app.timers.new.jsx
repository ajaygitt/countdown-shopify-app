import { useState } from "react";
import { useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export default function NewTimer() {
  const navigate = useNavigate();
  const shopify = useAppBridge();
  const [loading, setLoading] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [type, setType] = useState("fixed"); // fixed | evergreen
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [duration, setDuration] = useState("3600");
  const [targetType, setTargetType] = useState("all"); // all | products | collections
  const [productIds, setProductIds] = useState([]);
  const [collectionIds, setCollectionIds] = useState([]);
  
  // Appearance State
  const [backgroundColor, setBackgroundColor] = useState("#000000");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [position, setPosition] = useState("top"); // top | bottom | inline
  const [message, setMessage] = useState("Hurry! Sale ends in:");
  const [isActive, setIsActive] = useState("true"); // "true" or "false" string for select

  const handleProductSelection = async () => {
    const selected = await shopify.resourcePicker({
      type: "product",
      multiple: true,
      selectionIds: productIds.map(id => ({ id })),
    });

    if (selected) {
      setProductIds(selected.map((product) => product.id));
    }
  };

  const handleCollectionSelection = async () => {
    const selected = await shopify.resourcePicker({
      type: "collection",
      multiple: true,
      selectionIds: collectionIds.map(id => ({ id })),
    });

    if (selected) {
      setCollectionIds(selected.map((collection) => collection.id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        const payload = {
            name,
            type,
            startDate: type === 'fixed' ? startDate : null,
            endDate: type === 'fixed' ? endDate : null,
            duration: type === 'evergreen' ? parseInt(duration) : null,
            targetType,
            productIds: targetType === 'products' ? productIds : [],
            collectionIds: targetType === 'collections' ? collectionIds : [],
            backgroundColor,
            textColor,
            position,
            message,
            isActive: isActive === "true"
        };

        const response = await fetch("/app/api/timers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            shopify.toast.show("Timer created successfully");
            navigate("/app");
        } else {
            shopify.toast.show(data.error || "Failed to create timer");
        }
    } catch (err) {
        console.error(err);
        shopify.toast.show("An error occurred");
    } finally {
        setLoading(false);
    }
  };

  const sectionStyle = {
    border: "1px solid #ccc",
    padding: "20px",
    marginBottom: "20px",
    borderRadius: "8px",
    backgroundColor: "#fff"
  };

  const groupStyle = {
    marginBottom: "15px"
  };

  const labelStyle = {
    display: "block",
    marginBottom: "5px",
    fontWeight: "bold"
  };

  const inputStyle = {
    width: "100%",
    padding: "8px",
    boxSizing: "border-box",
    marginBottom: "5px",
    border: "1px solid #ddd",
    borderRadius: "4px"
  };

  const buttonStyle = {
    padding: "10px 20px",
    backgroundColor: "#008060",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    marginRight: "10px"
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#f4f4f4",
    color: "#333",
    border: "1px solid #ccc"
  };

  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "20px" }}>Create Countdown Timer</h1>
      
      <form onSubmit={handleSubmit}>
        
        {/* Basic Information */}
        <div style={sectionStyle}>
          <h2 style={{ marginTop: 0 }}>Basic Information</h2>
          
          <div style={groupStyle}>
            <label style={labelStyle}>Timer Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="e.g. Black Friday Sale"
              style={inputStyle}
              required
            />
          </div>

          <div style={groupStyle}>
            <label style={labelStyle}>Timer Type</label>
            <select 
              value={type} 
              onChange={(e) => setType(e.target.value)}
              style={inputStyle}
            >
              <option value="fixed">Fixed Date (Start/End)</option>
              <option value="evergreen">Evergreen (Resets per user)</option>
            </select>
          </div>

          {type === "fixed" && (
            <div style={{ display: "flex", gap: "20px" }}>
              <div style={{ ...groupStyle, flex: 1 }}>
                <label style={labelStyle}>Start Date</label>
                <input 
                  type="datetime-local" 
                  value={startDate} 
                  onChange={(e) => setStartDate(e.target.value)} 
                  style={inputStyle}
                  required
                />
              </div>
              <div style={{ ...groupStyle, flex: 1 }}>
                <label style={labelStyle}>End Date</label>
                <input 
                  type="datetime-local" 
                  value={endDate} 
                  onChange={(e) => setEndDate(e.target.value)} 
                  style={inputStyle}
                  required
                />
              </div>
            </div>
          )}

          {type === "evergreen" && (
            <div style={groupStyle}>
              <label style={labelStyle}>Duration (seconds)</label>
              <input 
                type="number" 
                value={duration} 
                onChange={(e) => setDuration(e.target.value)} 
                style={inputStyle}
                required
              />
              <small>How long the timer should run for each visitor.</small>
            </div>
          )}
        </div>

        {/* Targeting */}
        <div style={sectionStyle}>
          <h2 style={{ marginTop: 0 }}>Targeting</h2>
          
          <div style={groupStyle}>
            <label style={labelStyle}>Show on</label>
            <select 
              value={targetType} 
              onChange={(e) => setTargetType(e.target.value)}
              style={inputStyle}
            >
              <option value="all">All Products</option>
              <option value="products">Specific Products</option>
              <option value="collections">Specific Collections</option>
            </select>
          </div>

          {targetType === "products" && (
            <div style={groupStyle}>
              <button type="button" onClick={handleProductSelection} style={secondaryButtonStyle}>
                Select Products
              </button>
              <span style={{ marginLeft: "10px" }}>{productIds.length} products selected</span>
            </div>
          )}

          {targetType === "collections" && (
            <div style={groupStyle}>
              <button type="button" onClick={handleCollectionSelection} style={secondaryButtonStyle}>
                Select Collections
              </button>
              <span style={{ marginLeft: "10px" }}>{collectionIds.length} collections selected</span>
            </div>
          )}
        </div>

        {/* Appearance */}
        <div style={sectionStyle}>
          <h2 style={{ marginTop: 0 }}>Appearance</h2>
          
          <div style={groupStyle}>
            <label style={labelStyle}>Message</label>
            <input 
              type="text" 
              value={message} 
              onChange={(e) => setMessage(e.target.value)} 
              style={inputStyle}
            />
          </div>

          <div style={groupStyle}>
            <label style={labelStyle}>Position</label>
            <select 
              value={position} 
              onChange={(e) => setPosition(e.target.value)}
              style={inputStyle}
            >
              <option value="top">Top Bar</option>
              <option value="bottom">Bottom Bar</option>
              <option value="inline">Inline (Manual Placement)</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "20px" }}>
            <div style={{ ...groupStyle, flex: 1 }}>
              <label style={labelStyle}>Background Color</label>
              <input 
                type="color" 
                value={backgroundColor} 
                onChange={(e) => setBackgroundColor(e.target.value)} 
                style={{ ...inputStyle, height: "40px", padding: "2px" }}
              />
            </div>
            <div style={{ ...groupStyle, flex: 1 }}>
              <label style={labelStyle}>Text Color</label>
              <input 
                type="color" 
                value={textColor} 
                onChange={(e) => setTextColor(e.target.value)} 
                style={{ ...inputStyle, height: "40px", padding: "2px" }}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ marginTop: "20px" }}>
          <button type="submit" disabled={loading} style={buttonStyle}>
            {loading ? "Creating..." : "Create Timer"}
          </button>
          <button type="button" onClick={() => navigate("/app")} style={secondaryButtonStyle}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}


