import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import axios from "axios";

export default function IndicatorChart({ symbol, timeframe }) {
  const [smaSeries, setSmaSeries] = useState([]);
  const [rsiSeries, setRsiSeries] = useState([]);
  const [macdSeries, setMacdSeries] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!symbol) return;

    const fetchIndicators = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/stock/${symbol}/indicators?timeframe=${timeframe}`
        );

        if (!res.data || !res.data.indicators) {
          setError("No indicator data found for this stock.");
          return;
        }

        const data = res.data.indicators;
        const dates = data.map((item) => item.Date);
        setCategories(dates);

        // SMA
        setSmaSeries([
          { name: "SMA5", data: data.map((item) => item.SMA5) },
          { name: "SMA20", data: data.map((item) => item.SMA20) },
          { name: "SMA50", data: data.map((item) => item.SMA50) },
        ]);

        // RSI
        setRsiSeries([{ name: "RSI (14)", data: data.map((item) => item.RSI) }]);

        // MACD + Signal
        setMacdSeries([
          { name: "MACD", data: data.map((item) => item.MACD) },
          { name: "Signal", data: data.map((item) => item.Signal) },
        ]);

        setError(null);
      } catch (err) {
        console.error("Error fetching indicators:", err);
        setError(err.response?.status === 404 ? "Indicators not found" : "Network error");
      }
    };

    fetchIndicators();
  }, [symbol, timeframe]);

  // Base chart styling for dark mode
  const baseChartOptions = {
    chart: { background: "#1f2937", foreColor: "#fff" },
    xaxis: { categories, labels: { style: { colors: "#fff" } } },
    yaxis: { labels: { style: { colors: "#fff" } } },
    legend: { labels: { colors: "#fff" } },
  };

  return (
    <div className="bg-gray-800 p-4 rounded-xl shadow-lg">
      {error && <p className="text-red-500 mb-2">{error}</p>}

      {/* SMA Chart */}
      <Chart
        options={{
          ...baseChartOptions,
          title: { text: `SMA Indicators - ${symbol}`, style: { color: "#fff" } },
        }}
        series={smaSeries}
        type="line"
        height={250}
      />

      {/* RSI Chart */}
      <Chart
        options={{
          ...baseChartOptions,
          title: { text: `RSI (14) - ${symbol}`, style: { color: "#fff" } },
          yaxis: { min: 0, max: 100, labels: { style: { colors: "#fff" } } },
        }}
        series={rsiSeries}
        type="line"
        height={150}
      />

      {/* MACD Chart */}
      <Chart
        options={{
          ...baseChartOptions,
          title: { text: `MACD - ${symbol}`, style: { color: "#fff" } },
        }}
        series={macdSeries}
        type="line"
        height={200}
      />
    </div>
  );
}

