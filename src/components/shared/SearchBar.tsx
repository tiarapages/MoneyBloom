"use client";

import { useState, useCallback } from "react";
import { Search, X } from "lucide-react";
import { motion } from "framer-motion";

interface SearchBarProps {
  onSearch: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({ onSearch, placeholder = "Search transactions..." }: SearchBarProps) {
  const [value, setValue] = useState("");

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setValue(e.target.value);
      onSearch(e.target.value);
    },
    [onSearch]
  );

  const handleClear = useCallback(() => {
    setValue("");
    onSearch("");
  }, [onSearch]);

  return (
    <div className="relative">
      <Search
        size={16}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-plum/40"
      />
      <input
        id="search-bar"
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="input-bloom pl-10 pr-10"
      />
      {value && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={handleClear}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-plum/40 hover:text-plum transition-colors"
          aria-label="Clear search"
        >
          <X size={16} />
        </motion.button>
      )}
    </div>
  );
}
