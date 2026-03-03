"use client";

import { useState, useEffect, useRef } from "react";

export default function Home() {
  const [blocks, setBlocks] = useState([
    "Block One",
    "Block Two",
    "Block Three",
    "Block Four",
    "Block Five",
    "Block Six",
    "plus"
  ]);

  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuIndex(null);
      }
    };

    if (openMenuIndex !== null) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenuIndex]);

  const handleEdit = (index: number) => {
    console.log(`Edit block ${index}`);
    setOpenMenuIndex(null);
  };

  const handleDelete = (index: number) => {
    console.log(`Delete block ${index}`);
    setOpenMenuIndex(null);
  };

  const handleAddBlock = () => {
    if (inputValue.trim()) {
      const newBlocks = [...blocks];
      newBlocks.splice(blocks.length - 1, 0, inputValue.trim());
      setBlocks(newBlocks);
      setInputValue("");
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {blocks.map((text, index) => (
          <div
            key={index}
            className={`aspect-square border-2 border-gray-800 rounded-lg flex items-center justify-center bg-white hover:bg-gray-50 transition-colors relative ${
              text === "plus" ? "cursor-pointer" : ""
            }`}
            onClick={text === "plus" ? () => setIsDialogOpen(true) : undefined}
          >
            {text === "plus" ? (
              <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M24 10V38M10 24H38"
                  stroke="#1f2937"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <span className="text-xl font-medium text-gray-800">{text}</span>
            )}

            {/* Dots menu button - only show for non-plus blocks */}
            {text !== "plus" && (
              <button
                onClick={() => setOpenMenuIndex(openMenuIndex === index ? null : index)}
                className="absolute top-2 right-2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="10" cy="4" r="1.5" fill="#1f2937" />
                  <circle cx="10" cy="10" r="1.5" fill="#1f2937" />
                  <circle cx="10" cy="16" r="1.5" fill="#1f2937" />
                </svg>
              </button>
            )}

            {/* Context menu */}
            {openMenuIndex === index && (
              <div
                ref={menuRef}
                className="absolute top-12 right-2 bg-white border-2 border-gray-800 rounded-lg shadow-lg overflow-hidden z-10"
              >
                <button
                  onClick={() => handleEdit(index)}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors text-gray-800"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors text-gray-800"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 border-2 border-gray-800">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Add New Block</h2>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAddBlock();
                }
              }}
              placeholder="Enter block text"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg mb-4 focus:outline-none focus:border-gray-800"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setIsDialogOpen(false);
                  setInputValue("");
                }}
                className="px-4 py-2 border-2 border-gray-800 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddBlock}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
