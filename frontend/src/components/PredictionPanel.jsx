import React, { useEffect, useState } from "react";
import axios from "axios";

export default function PredictionPanel({ symbol, timeframe, onTogglePattern }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  // Pattern toggle states
  const [showDoji, setShowDoji] = useState(false);
  const [showBearishEngulfing, setShowBearishEngulfing] = useState(false);
  const [showBullishEngulfing, setShowBullishEngulfing] = useState(false);
  const [showShootingStar, setShowShootingStar] = useState(false);
  const [showHammer, setShowHammer] = useState(false);

  const isIndianStock = symbol.endsWith(".NS") || symbol.endsWith(".BO");
  const currencySymbol = isIndianStock ? "₹" : "$";

  useEffect(() => {
    if (!symbol) return;

    const fetchData = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/stock/${symbol}?timeframe=${timeframe}`
        );

        if (!res.data || !res.data.next_day_prediction) {
          setError("No prediction data found for this stock.");
          setData(null);
          return;
        }

        setData(res.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching prediction:", err);
        setError(
          err.response?.status === 404 ? "Stock not found" : "Network error"
        );
        setData(null);
      }
    };

    fetchData();
  }, [symbol, timeframe]);

  const getTextColor = () => {
    if (!data?.next_day_prediction) return "text-gray-500";
    return data.next_day_prediction.prediction === "UP"
      ? "text-green-500"
      : "text-red-500";
  };

  const handleToggle = (pattern, setFn, value) => {
    setFn(value);
    onTogglePattern(pattern, value);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md text-center border border-gray-200">
      <h2 className="text-xl font-semibold mb-3 text-gray-800">
        Next Day Prediction
      </h2>

      {error ? (
        <p className="text-red-500">{error}</p>
      ) : !data ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <>
          {/* Prediction with confidence */}
          <p className={`text-2xl font-bold mb-2 ${getTextColor()}`}>
            {data.next_day_prediction.prediction} (
            {data.next_day_prediction.confidence}%)
          </p>

          {/* Market Sentiment */}
          {data.sentiment && (
            <p className="text-gray-600 mb-3">
              Market Sentiment:{" "}
              <span
                className={`font-semibold ${
                  data.sentiment.sentiment === "Bullish"
                    ? "text-green-600"
                    : data.sentiment.sentiment === "Bearish"
                    ? "text-red-600"
                    : "text-gray-600"
                }`}
              >
                {data.sentiment.sentiment}
              </span>
            </p>
          )}

          {/* Support & Resistance */}
          <div className="mb-3 text-sm text-gray-700">
            {data.support != null && (
              <p>
                Support: {currencySymbol}
                {Number(data.support).toFixed(2)}
              </p>
            )}
            {data.resistance != null && (
              <p>
                Resistance: {currencySymbol}
                {Number(data.resistance).toFixed(2)}
              </p>
            )}
          </div>

          {/* AI Summary */}
          {data.ai_summary && (
            <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 mb-3">
              <h3 className="font-semibold mb-1">Candlesticks patterns indicator</h3>
              
            </div>
          )}

          {/* Pattern Toggles */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => handleToggle("Doji", setShowDoji, !showDoji)}
              className={`px-3 py-1 rounded ${
                showDoji ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              Doji
            </button>
            <button
              onClick={() =>
                handleToggle("Bearish Engulfing", setShowBearishEngulfing, !showBearishEngulfing)
              }
              className={`px-3 py-1 rounded ${
                showBearishEngulfing ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              Bearish Engulfing
            </button>
            <button
              onClick={() =>
                handleToggle("Bullish Engulfing", setShowBullishEngulfing, !showBullishEngulfing)
              }
              className={`px-3 py-1 rounded ${
                showBullishEngulfing ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              Bullish Engulfing
            </button>
            <button
              onClick={() =>
                handleToggle("Shooting Star", setShowShootingStar, !showShootingStar)
              }
              className={`px-3 py-1 rounded ${
                showShootingStar ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              Shooting Star
            </button>
            <button
              onClick={() =>
                handleToggle("Hammer", setShowHammer, !showHammer)
              }
              className={`px-3 py-1 rounded ${
                showHammer ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              Hammer
            </button>
          </div>
        </>
      )}
    </div>
  );
}
