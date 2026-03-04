"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import AddBlockDialog from "@/components/AddBlockDialog";

interface User {
  id: number;
  username: string;
  email: string;
}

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
  const [editingBlock, setEditingBlock] = useState<{ index: number; text: string } | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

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
    setEditingBlock({ index, text: blocks[index] });
    setOpenMenuIndex(null);
  };

  const handleDelete = (index: number) => {
    const newBlocks = blocks.filter((_, i) => i !== index);
    setBlocks(newBlocks);
    setOpenMenuIndex(null);
  };

  const handleAddBlock = (blockText: string) => {
    const newBlocks = [...blocks];
    newBlocks.splice(blocks.length - 1, 0, blockText);
    setBlocks(newBlocks);
    setIsDialogOpen(false);
  };

  const handleSaveEdit = (blockText: string) => {
    if (editingBlock !== null) {
      const newBlocks = [...blocks];
      newBlocks[editingBlock.index] = blockText;
      setBlocks(newBlocks);
      setEditingBlock(null);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    // Don't allow dragging over the plus block
    if (blocks[index] === "plus") return;

    const newBlocks = [...blocks];
    const draggedBlock = newBlocks[draggedIndex];

    // Remove the dragged block from its original position
    newBlocks.splice(draggedIndex, 1);

    // Insert it at the new position
    newBlocks.splice(index, 0, draggedBlock);

    setBlocks(newBlocks);
    setDraggedIndex(index);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto mb-8 flex justify-end items-center gap-4">
        {user ? (
          <>
            <span className="text-gray-800 font-medium">
              Welcome, {user.username}!
            </span>
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Logout
            </button>
          </>
        ) : (
          <Link
            href="/login"
            className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Login
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-6 max-w-6xl mx-auto">
        {blocks.map((text, index) => (
          <div
            key={index}
            draggable={text !== "plus"}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={(e) => handleDrop(e)}
            onDragEnd={handleDragEnd}
            className={`aspect-square border-2 border-gray-800 rounded-lg flex items-center justify-center bg-white hover:bg-gray-50 transition-colors relative cursor-pointer ${
              draggedIndex === index ? "opacity-50" : ""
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
                className="absolute top-2 right-2 p-2 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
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
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors text-gray-800 cursor-pointer"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors text-gray-800 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {isDialogOpen && (
        <AddBlockDialog
          onClose={() => setIsDialogOpen(false)}
          onAdd={handleAddBlock}
        />
      )}
      {editingBlock !== null && (
        <AddBlockDialog
          key={editingBlock.index}
          onClose={() => setEditingBlock(null)}
          onAdd={handleSaveEdit}
          initialValue={editingBlock.text}
          title="Edit Block"
          submitButtonText="Save"
        />
      )}
    </div>
  );
}
