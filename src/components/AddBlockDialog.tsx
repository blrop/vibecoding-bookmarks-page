"use client";

import { useState, useEffect } from "react";

interface AddBlockDialogProps {
  onClose: () => void;
  onAdd: (title: string, link: string) => void;
  initialTitle?: string;
  initialLink?: string;
  title?: string;
  submitButtonText?: string;
}

export default function AddBlockDialog({
  onClose,
  onAdd,
  initialTitle = "",
  initialLink = "",
  title = "Add New Block",
  submitButtonText = "Add"
}: AddBlockDialogProps) {
  const [titleValue, setTitleValue] = useState(initialTitle);
  const [linkValue, setLinkValue] = useState(initialLink);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        setTitleValue("");
        setLinkValue("");
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  const handleAdd = () => {
    if (titleValue.trim() && linkValue.trim()) {
      let finalLink = linkValue.trim();

      // Add https:// if no protocol is specified
      if (!finalLink.startsWith('http://') && !finalLink.startsWith('https://')) {
        finalLink = 'https://' + finalLink;
      }

      onAdd(titleValue.trim(), finalLink);
      setTitleValue("");
      setLinkValue("");
    }
  };

  const handleCancel = () => {
    onClose();
    setTitleValue("");
    setLinkValue("");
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
        <div className="space-y-4 mb-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-800 mb-2">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAdd();
                }
              }}
              placeholder="Enter block title"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-gray-800"
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="link" className="block text-sm font-medium text-gray-800 mb-2">
              Link
            </label>
            <input
              id="link"
              type="text"
              value={linkValue}
              onChange={(e) => setLinkValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAdd();
                }
              }}
              placeholder="Enter link URL"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-gray-800"
            />
          </div>
        </div>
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
