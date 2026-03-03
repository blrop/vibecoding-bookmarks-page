"use client";

import { useState, useEffect } from "react";

interface AddBlockDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (blockText: string) => void;
  initialValue?: string;
  title?: string;
  submitButtonText?: string;
}

export default function AddBlockDialog({
  isOpen,
  onClose,
  onAdd,
  initialValue = "",
  title = "Add New Block",
  submitButtonText = "Add"
}: AddBlockDialogProps) {
  const [inputValue, setInputValue] = useState(initialValue);

  useEffect(() => {
    setInputValue(initialValue);
  }, [initialValue, isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        setInputValue("");
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAdd = () => {
    if (inputValue.trim()) {
      onAdd(inputValue.trim());
      setInputValue("");
    }
  };

  const handleCancel = () => {
    onClose();
    setInputValue("");
  };

  return (
    <div
      className="fixed inset-0 bg-gray-500/30 flex items-center justify-center z-50"
      onClick={handleCancel}
    >
      <div
        className="bg-white rounded-lg p-6 w-96 border-2 border-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold mb-4 text-gray-800">{title}</h2>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleAdd();
            }
          }}
          placeholder="Enter block text"
          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg mb-4 focus:outline-none focus:border-gray-800"
          autoFocus
        />
        <div className="flex gap-2 justify-end">
          <button
            onClick={handleCancel}
            className="px-4 py-2 border-2 border-gray-800 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            {submitButtonText}
          </button>
        </div>
      </div>
    </div>
  );
}
