import React, { useState } from "react";
import Navbar from "./components/Navbar";
import PredictionPanel from "./components/PredictionPanel";
import CandlestickChart from "./components/CandlestickChart";
import axios from "axios";

function App() {
  const [symbol, setSymbol] = useState("AAPL");
  const [timeframe, setTimeframe] = useState("2m");
  const [patterns, setPatterns] = useState({}); // Pattern data from API
  const [activePatterns, setActivePatterns] = useState({}); // Track toggle state

  const handleTogglePattern = async (patternName) => {
    const isActive = !!activePatterns[patternName];
    const newState = !isActive;

    setActivePatterns((prev) => ({
      ...prev,
      [patternName]: newState,
    }));

    if (!newState) {
      // If turning off, remove from chart
      setPatterns((prev) => ({ ...prev, [patternName]: [] }));
      return;
    }

    try {
      const res = await axios.get(
        `http://localhost:8000/patterns/${symbol}?pattern=${encodeURIComponent(
          patternName
        )}&timeframe=${timeframe}`
      );
      setPatterns((prev) => ({
        ...prev,
        [patternName]: res.data.patterns || [],
      }));
    } catch (err) {
      console.error(`Error fetching ${patternName} pattern:`, err);
    }
  };

  return (
    <div className="bg-gray-900 min-h-screen text-white">
      <Navbar />

      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">
          📈 Stock Prediction Dashboard
        </h1>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <input
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            placeholder="Enter Symbol e.g. AAPL"
            className="border px-4 py-2 rounded-lg text-black"
          />

          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="border px-4 py-2 rounded-lg text-black"
          >
            <option value="2m">2 Months</option>
            <option value="4m">4 Months</option>
            <option value="6m">6 Months</option>
            <option value="1y">1 Year</option>
          </select>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <CandlestickChart
              symbol={symbol}
              timeframe={timeframe}
              patterns={patterns} // Chart receives pattern data
            />
          </div>

          <PredictionPanel
            symbol={symbol}
            timeframe={timeframe}
            onTogglePattern={handleTogglePattern} // Function for toggles
            activePatterns={activePatterns} // Let panel know what's active
          />
        </div>
      </div>
    </div>
  );
}

export default App;
