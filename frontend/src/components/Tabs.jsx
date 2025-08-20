// Tabs.jsx
import React, { useState } from "react";

export default function Tabs({ tabs }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      {/* Tab Headers */}
      <div className="flex space-x-4 mb-4">
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            onKeyPress={(e) => e.key === "Enter" && setActive(i)}
            className={`px-4 py-2 rounded transition-all duration-200 ${
              i === active
                ? "bg-blue-500 text-white shadow-md"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-2 transition-all duration-200">
        {tabs[active].content || <p className="text-gray-500">No content available</p>}
      </div>
    </div>
  );
}

