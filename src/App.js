import React, { useState } from "react";

export default function App() {
  const [projectTitle, setProjectTitle] = useState("");

  const [walls, setWalls] = useState([
    { length: "", hasDoors: false, doors: [] }
  ]);

  const [corners, setCorners] = useState({ fixed: "", flex: "" });
  const [results, setResults] = useState(null);
  const [customItems, setCustomItems] = useState([{ name: "", qty: "" }]);

  const PANEL_SIZES = [4, 3, 2, 1.5, 1];

  const inputStyle = {
    width: "100%",
    maxWidth: "150px",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #cfd8e3",
    fontSize: 14,
    outline: "none",
    marginTop: 5
  };

  const fullInput = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #cfd8e3",
    fontSize: 14,
    outline: "none",
    marginTop: 5,
    boxSizing: "border-box"
  };

  const buttonStyle = {
    padding: "12px 18px",
    background: "#1f3a5f",
    color: "white",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "bold"
  };

  const secondaryButton = {
    ...buttonStyle,
    background: "#4a6fa5"
  };

  const dangerButton = {
    padding: "6px 10px",
    background: "#e55353",
    color: "white",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 12
  };

  const calculatePanels = (length) => {
    let remaining = length;
    const breakdown = {};

    PANEL_SIZES.forEach(size => {
      const count = Math.floor(remaining / size);
      if (count > 0) {
        breakdown[size] = count;
        remaining = +(remaining - count * size).toFixed(2);
      }
    });

    return { breakdown, remaining };
  };

  const addWall = () => {
    setWalls([...walls, { length: "", hasDoors: false, doors: [] }]);
  };

  const removeWall = (index) => {
    const updated = walls.filter((_, i) => i !== index);
    setWalls(updated.length ? updated : [{ length: "", hasDoors: false, doors: [] }]);
  };

  const updateWallLength = (index, value) => {
    const updated = [...walls];
    updated[index].length = value === "" ? "" : Number(value);
    setWalls(updated);
  };

  const toggleDoors = (index) => {
    const updated = [...walls];
    updated[index].hasDoors = !updated[index].hasDoors;

    if (updated[index].hasDoors) {
      updated[index].doors = [{ width: 3, type: "Standard" }];
    } else {
      updated[index].doors = [];
    }

    setWalls(updated);
  };

  const addDoor = (wallIndex) => {
    const updated = [...walls];
    updated[wallIndex].doors.push({ width: 3, type: "Standard" });
    setWalls(updated);
  };

  const updateDoor = (wallIndex, doorIndex, field, value) => {
    const updated = [...walls];
    updated[wallIndex].doors[doorIndex][field] = field === "width" ? Number(value) : value;
    setWalls(updated);
  };

  const calculateProject = () => {
    const customSummary = {};
    let totalLF = 0;
    let totalPanels = {};
    const doorCounts = {};

    const wallResults = walls.map((wall) => {
      totalLF += Number(wall.length || 0);
      const doorWidth = wall.hasDoors
        ? wall.doors.reduce((sum, d) => sum + d.width, 0)
        : 0;

      if (wall.hasDoors) {
        wall.doors.forEach(d => {
          const key = `${d.width}FT ${d.type}`;
          doorCounts[key] = (doorCounts[key] || 0) + 1;
        });
      }

      const adjustedLength = Math.max(wall.length - doorWidth, 0);
      const { breakdown, remaining } = calculatePanels(adjustedLength);

      Object.entries(breakdown).forEach(([size, count]) => {
        totalPanels[size] = (totalPanels[size] || 0) + count;
      });

      return { ...wall, doorWidth, adjustedLength, breakdown, remaining };
    });

    customItems.forEach(item => {
      if (item.name && item.qty) {
        customSummary[item.name] = (customSummary[item.name] || 0) + Number(item.qty);
      }
    });

    setResults({
      customSummary,
      totalLF,
      wallResults,
      totalPanels,
      doorCounts,
      fixedCorners: corners.fixed,
      flexCorners: corners.flex
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ fontFamily: "Arial", background: "linear-gradient(135deg, #eef2f7 0%, #d9e3f0 100%)", minHeight: "100vh", padding: 20 }}>
      <div style={{ maxWidth: 1000, margin: "auto" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: 2, color: "#4a6fa5", marginBottom: 5 }}>
              TWS NORTH SAN ANTONIO
            </div>
            <h1 style={{ color: "#1f3a5f", marginBottom: 5 }}>Temporary Wall Systems Estimator</h1>
            <p style={{ color: "#6c8bbd" }}>Enter your project details below</p>
          </div>

          <img
            src="/mnt/data/E629BDC7-1D77-47A8-B0D1-17032BAD1122.png"
            alt="TWS Logo"
            style={{ height: 60, objectFit: "contain" }}
          />
        </div>

        <div style={{ background: "white", padding: 25, borderRadius: 16, boxShadow: "0 10px 30px rgba(31,58,95,0.12)", marginBottom: 20, border: "1px solid #e3eaf3" }}>

          <h2>Project Name</h2>
          <input
            type="text"
            placeholder="Project Name"
            maxLength={200}
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            style={fullInput}
          />

          <h2 style={{ marginTop: 25 }}>Walls</h2>

          {walls.map((wall, wIndex) => (
            <div key={wIndex} style={{ marginBottom: 20, paddingBottom: 15, borderBottom: "1px solid #eee" }}>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label style={{ fontWeight: "bold" }}>Wall {wIndex + 1} (LF)</label>

                {wIndex > 0 && (
                  <button onClick={() => removeWall(wIndex)} style={dangerButton}>
                    Remove
                  </button>
                )}
              </div>

              <input
                type="number"
                placeholder="Length (ft)"
                value={wall.length || ""}
                onChange={(e) => updateWallLength(wIndex, e.target.value)}
                style={inputStyle}
              />

              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                <span style={{ fontWeight: "bold" }}>Has Door</span>
                <div
                  onClick={() => toggleDoors(wIndex)}
                  style={{
                    width: 50,
                    height: 26,
                    background: wall.hasDoors ? "#1f3a5f" : "#ccc",
                    borderRadius: 20,
                    position: "relative",
                    cursor: "pointer"
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      background: "white",
                      borderRadius: "50%",
                      position: "absolute",
                      top: 2,
                      left: wall.hasDoors ? 26 : 2
                    }}
                  />
                </div>
              </div>

              {wall.hasDoors && wall.doors.map((door, dIndex) => (
                <div key={dIndex} style={{ display: "flex", gap: 10, marginTop: 10 }}>
                  <select value={door.width} onChange={(e) => updateDoor(wIndex, dIndex, "width", e.target.value)} style={inputStyle}>
                    <option value={3}>3 ft</option>
                    <option value={4}>4 ft</option>
                    <option value={6}>6 ft</option>
                    <option value={8}>8 ft</option>
                  </select>

                  <select value={door.type} onChange={(e) => updateDoor(wIndex, dIndex, "type", e.target.value)} style={inputStyle}>
                    <option value="Standard">Standard</option>
                    <option value="Sliding">Sliding</option>
                    <option value="Double">Double</option>
                  </select>
                </div>
              ))}

              {wall.hasDoors && (
                <button style={{ ...secondaryButton, marginTop: 10 }} onClick={() => addDoor(wIndex)}>
                  + Add Door
                </button>
              )}
            </div>
          ))}

          <button style={buttonStyle} onClick={addWall}>+ Add Wall</button>

          <h2 style={{ marginTop: 30 }}>Corners</h2>

          <div style={{ display: "flex", marginTop: 10 }}>
            <div style={{ flex: 1, marginRight: 20 }}>
              <label>Fixed Corners</label>
              <input
                placeholder="Qty #"
                type="number"
                value={corners.fixed || ""}
                onChange={(e) => setCorners({ ...corners, fixed: e.target.value === "" ? "" : Number(e.target.value) })}
                style={inputStyle}
              />
            </div>

            <div style={{ flex: 1 }}>
              <label>Flex Corners</label>
              <input
                placeholder="Qty #"
                type="number"
                value={corners.flex || ""}
                onChange={(e) => setCorners({ ...corners, flex: e.target.value === "" ? "" : Number(e.target.value) })}
                style={inputStyle}
              />
            </div>
          </div>

          <h2 style={{ marginTop: 30 }}>Custom Items</h2>

          {customItems.map((item, index) => (
            <div key={index} style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <input
                type="text"
                placeholder="Item Name"
                value={item.name}
                onChange={(e) => {
                  const updated = [...customItems];
                  updated[index].name = e.target.value;
                  setCustomItems(updated);
                }}
                style={inputStyle}
              />

              <input
                type="number"
                placeholder="Qty #"
                value={item.qty || ""}
                onChange={(e) => {
                  const updated = [...customItems];
                  updated[index].qty = e.target.value === "" ? "" : Number(e.target.value);
                  setCustomItems(updated);
                }}
                style={inputStyle}
              />
            </div>
          ))}

          <button
            style={{ ...secondaryButton, marginTop: 10 }}
            onClick={() => setCustomItems([...customItems, { name: "", qty: "" }])}
          >
            + Add Item
          </button>

          <button
            onClick={calculateProject}
            style={{ ...buttonStyle, marginTop: 20, width: "100%" }}
          >
            Calculate Project
          </button>
        </div>

        {results && (
          <>
            <h2 style={{ marginBottom: 10 }}>Results</h2>

            {results.wallResults.map((wall, i) => (
              <div key={i} style={{ background: "white", padding: 15, borderRadius: 10, marginBottom: 10 }}>
                <h4>Wall {i + 1}</h4>
                <p>Length: {wall.length} ft</p>

                {wall.hasDoors && (
                  <>
                    <strong>Doors</strong>
                    {wall.doors.map((d, idx) => (
                      <p key={idx}>{d.width}FT {d.type}</p>
                    ))}
                  </>
                )}

                <strong>Panels</strong>
                {Object.entries(wall.breakdown).map(([size, count]) => (
                  <p key={size}>{size} ft: {count}</p>
                ))}
              </div>
            ))}

            <div style={{ background: "#1f3a5f", color: "white", padding: 20, borderRadius: 10 }}>
              <h3>{projectTitle || "Project Summary"}</h3>
              <p>Total Linear Feet (including doors) = {results.totalLF} LF</p>

              <p>Total # of Fixed Corners = {results.fixedCorners}</p>
              <p>Total # of Flex Corners = {results.flexCorners}</p>

              {Object.entries(results.doorCounts).map(([type, count]) => (
                <p key={type}>Total # of {type} Doors = {count}</p>
              ))}

              {Object.entries(results.customSummary || {}).map(([name, qty]) => (
                <p key={name}>Total # of {name} = {qty}</p>
              ))}

              <h4>Panels</h4>
              {Object.entries(results.totalPanels).map(([size, count]) => (
                <p key={size}>{size} ft panels: {count}</p>
              ))}
            </div>

            <button
              onClick={handlePrint}
              style={{ ...buttonStyle, marginTop: 20, width: "100%" }}
            >
              Print
            </button>
          </>
        )}
      </div>
    </div>
  );
}
