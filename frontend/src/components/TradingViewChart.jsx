import React, { useEffect, useRef } from "react";
import { AdvancedRealTimeChart } from "react-ts-tradingview-widgets";

export default function TradingViewChart({ symbol }) {
  const containerRef = useRef(null);

  // Force widget to fill the container
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.style.height = "700px"; // ✅ Taller chart
      containerRef.current.style.width = "100%";
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full bg-white rounded-lg shadow-lg overflow-hidden"
      style={{ height: "700px" }}
    >
      <AdvancedRealTimeChart
        symbol={symbol}
        theme="light"
        interval="D"
        autosize={true}
        hide_side_toolbar={false}
        allow_symbol_change={false}
        style="1"
        withdateranges={true}
      />
    </div>
  );
}
