"use client";

import { useState } from "react";
import { Button } from "@/app/components/ui/button";

interface TimeFilterToggleProps {
  onFilterChange: (filter: string) => void;
  currentFilter?: string;
}

export default function TimeFilterToggle({ onFilterChange, currentFilter = "24h" }: TimeFilterToggleProps) {
  const [activeFilter, setActiveFilter] = useState(currentFilter);

  const filters = [
    { key: "24h", label: "24h" },
    { key: "yesterday", label: "Yesterday" },
    { key: "7d", label: "7 days" }
  ];

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    onFilterChange(filter);
  };

  return (
    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
      {filters.map((filter) => (
        <Button
          key={filter.key}
          variant={activeFilter === filter.key ? "default" : "ghost"}
          size="sm"
          onClick={() => handleFilterChange(filter.key)}
          className={`px-3 py-1 text-xs font-medium transition-all duration-200 ${
            activeFilter === filter.key
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
          }`}
        >
          {filter.label}
        </Button>
      ))}
    </div>
  );
}
