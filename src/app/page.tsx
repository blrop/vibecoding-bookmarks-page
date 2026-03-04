"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import AddBlockDialog from "@/components/AddBlockDialog";

interface User {
  id: number;
  username: string;
  email: string;
}

interface Block {
  id?: number;
  title: string;
  link: string;
  isPlus?: boolean;
}

export default function Home() {
  const [blocks, setBlocks] = useState<Block[]>([
    { title: "", link: "", isPlus: true },
  ]);

  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<{ index: number; title: string; link: string } | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      // Load user's links from database
      fetch(`/api/links?userId=${parsedUser.id}`)
        .then(response => response.json())
        .then(data => {
          if (data.success && data.links.length > 0) {
            const userBlocks = data.links.map((link: any) => ({
              id: link.id,
              title: link.title,
              link: link.link,
            }));
            setBlocks([...userBlocks, { title: "", link: "", isPlus: true }]);
          }
        })
        .catch(error => {
          console.error("Error loading links:", error);
        });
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
    const block = blocks[index];
    setEditingBlock({ index, title: block.title, link: block.link });
    setOpenMenuIndex(null);
  };

  const handleDelete = async (index: number) => {
    const block = blocks[index];

    if (!user) {
      alert("Please log in to delete blocks");
      setOpenMenuIndex(null);
      return;
    }

    if (!block.id) {
      // If no id, just remove from UI (shouldn't happen normally)
      const newBlocks = blocks.filter((_, i) => i !== index);
      setBlocks(newBlocks);
      setOpenMenuIndex(null);
      return;
    }

    try {
      const response = await fetch(`/api/links?id=${block.id}&userId=${user.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        const newBlocks = blocks.filter((_, i) => i !== index);
        setBlocks(newBlocks);
        setOpenMenuIndex(null);

        // Update positions after deletion
        await saveBlockOrder(newBlocks);
      } else {
        alert(data.error || "Failed to delete block");
      }
    } catch (error) {
      console.error("Error deleting block:", error);
      alert("An error occurred while deleting the block");
    }
  };

  const handleAddBlock = async (title: string, link: string) => {
    if (!user) {
      alert("Please log in to add blocks");
      setIsDialogOpen(false);
      return;
    }

    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, link, userId: user.id }),
      });

      const data = await response.json();

      if (response.ok) {
        const newBlocks = [...blocks];
        newBlocks.splice(blocks.length - 1, 0, {
          id: data.link.id,
          title,
          link
        });
        setBlocks(newBlocks);
        setIsDialogOpen(false);
      } else {
        alert(data.error || "Failed to add block");
      }
    } catch (error) {
      console.error("Error adding block:", error);
      alert("An error occurred while adding the block");
    }
  };

  const handleSaveEdit = (title: string, link: string) => {
    if (editingBlock !== null) {
      const newBlocks = [...blocks];
      newBlocks[editingBlock.index] = { title, link };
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
    if (blocks[index].isPlus) return;

    const newBlocks = [...blocks];
    const draggedBlock = newBlocks[draggedIndex];

    // Remove the dragged block from its original position
    newBlocks.splice(draggedIndex, 1);

    // Insert it at the new position
    newBlocks.splice(index, 0, draggedBlock);

    setBlocks(newBlocks);
    setDraggedIndex(index);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedIndex(null);

    // Save the new order to the database
    if (user) {
      await saveBlockOrder();
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const saveBlockOrder = async (blocksToSave?: Block[]) => {
    if (!user) return;

    try {
      // Use provided blocks or current blocks state
      const currentBlocks = blocksToSave || blocks;

      // Get all non-plus block IDs in current order
      const linkIds = currentBlocks
        .filter(block => !block.isPlus && block.id)
        .map(block => block.id);

      const response = await fetch("/api/links/reorder", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ linkIds, userId: user.id }),
      });

      if (!response.ok) {
        const data = await response.json();
        console.error("Failed to save order:", data.error);
      }
    } catch (error) {
      console.error("Error saving block order:", error);
    }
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
        {blocks.map((block, index) => {
          const isPlusBlock = block.isPlus;

          return isPlusBlock ? (
            <div
              key={index}
              className="aspect-square border-2 border-gray-800 rounded-lg flex items-center justify-center bg-white hover:bg-gray-50 transition-colors relative cursor-pointer"
              onClick={() => setIsDialogOpen(true)}
            >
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
            </div>
          ) : (
            <a
              key={index}
              href={block.link}
              draggable={true}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e)}
              onDragEnd={handleDragEnd}
              className={`aspect-square border-2 border-gray-800 rounded-lg flex items-center justify-center bg-white hover:bg-gray-50 transition-colors relative cursor-pointer ${
                draggedIndex === index ? "opacity-50" : ""
              }`}
            >
              <span className="text-xl font-medium text-gray-800">{block.title}</span>

              {/* Dots menu button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setOpenMenuIndex(openMenuIndex === index ? null : index);
                }}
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

              {/* Context menu */}
              {openMenuIndex === index && (
                <div
                  ref={menuRef}
                  className="absolute top-12 right-2 bg-white border-2 border-gray-800 rounded-lg shadow-lg overflow-hidden z-10"
                >
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleEdit(index);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors text-gray-800 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleDelete(index);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors text-gray-800 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              )}
            </a>
          );
        })}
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
          initialTitle={editingBlock.title}
          initialLink={editingBlock.link}
          title="Edit Block"
          submitButtonText="Save"
        />
      )}
    </div>
  );
}
