import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";

const PATTERN_CONFIG = {
  "Doji": { symbol: "diamond", color: "#2563eb" },
  "Bullish Engulfing": { symbol: "triangle-up", color: "#16a34a" },
  "Bearish Engulfing": { symbol: "triangle-down", color: "#dc2626" },
  "Hammer": { symbol: "star", color: "#f59e0b" },
  "Shooting Star": { symbol: "x", color: "#7c3aed" },
  "_default": { symbol: "circle", color: "#374151" }
};

export default function CandlestickChart({ symbol, timeframe, patterns }) {
  const [ohlc, setOhlc] = useState([]);
  const [support, setSupport] = useState(null);
  const [resistance, setResistance] = useState(null);
  const [error, setError] = useState(null);

  const isIndianStock = symbol?.endsWith?.(".NS") || symbol?.endsWith?.(".BO");
  const currencySymbol = isIndianStock ? "₹" : "$";

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(
          `http://localhost:8000/stock/${symbol}?timeframe=${timeframe}`
        );
        const data = await res.json();

        if (!data?.ohlc?.length) {
          setError("No data found");
          setOhlc([]);
          return;
        }

        setError(null);
        setOhlc(data.ohlc);
        setSupport(data.support);
        setResistance(data.resistance);
      } catch (err) {
        console.error(err);
        setError("Error fetching data");
        setOhlc([]);
      }
    }

    if (symbol) fetchData();
  }, [symbol, timeframe]);

  const dates = ohlc.map((d) => d.Date);
  const open = ohlc.map((d) => d.Open);
  const high = ohlc.map((d) => d.High);
  const low = ohlc.map((d) => d.Low);
  const close = ohlc.map((d) => d.Close);

  // Convert patterns object { patternName: [ {Date, Price, Pattern}, ... ] }
  // into Plotly traces
  const patternTraces = Object.entries(patterns || {}).flatMap(([pattern, pts]) => {
    if (!pts?.length) return [];
    const cfg = PATTERN_CONFIG[pattern] || PATTERN_CONFIG["_default"];
    return [{
      x: pts.map((p) => p.Date),
      y: pts.map((p) => Number(p.Price) * 1.002),
      mode: "markers+text",
      name: pattern,
      text: pts.map(() => pattern),
      textposition: "top center",
      marker: {
        symbol: cfg.symbol,
        size: 12,
        color: cfg.color,
        line: { width: 1, color: "#000" },
      },
      type: "scatter",
      hoverinfo: "text",
    }];
  });

  return (
    <div className="bg-white p-4 rounded-xl shadow-lg">
      {error && <p className="text-red-500">{error}</p>}

      <Plot
        data={[
          {
            x: dates,
            open,
            high,
            low,
            close,
            type: "candlestick",
            name: `${symbol} Price`,
            increasing: { line: { color: "#16a34a", width: 2 } },
            decreasing: { line: { color: "#dc2626", width: 2 } },
          },
          ...patternTraces,
        ]}
        layout={{
          dragmode: "pan",
          hovermode: "x unified",
          showlegend: patternTraces.length > 0,
          plot_bgcolor: "#ffffff",
          paper_bgcolor: "#ffffff",
          margin: { l: 60, r: 20, t: 20, b: 40 },
          xaxis: {
            type: "date",
            tickformat: "%b %d",
            showgrid: true,
            gridcolor: "#f2f2f2",
            tickangle: -15,
            ticks: "outside",
            showline: true,
            linecolor: "#ccc",
            rangeslider: { visible: false },
          },
          yaxis: {
            tickprefix: currencySymbol,
            showgrid: true,
            gridcolor: "#f2f2f2",
            showline: true,
            linecolor: "#ccc",
          },
          shapes: [
            support && {
              type: "line",
              x0: dates[0],
              x1: dates[dates.length - 1],
              y0: support,
              y1: support,
              line: { color: "green", width: 2, dash: "dot" },
              xref: "x",
              yref: "y",
            },
            resistance && {
              type: "line",
              x0: dates[0],
              x1: dates[dates.length - 1],
              y0: resistance,
              y1: resistance,
              line: { color: "red", width: 2, dash: "dot" },
              xref: "x",
              yref: "y",
            },
          ].filter(Boolean),
        }}
        style={{ width: "100%", height: "600px" }}
        config={{
          responsive: true,
          displayModeBar: false,
          scrollZoom: true,
          doubleClick: "reset",
        }}
      />
    </div>
  );
}
