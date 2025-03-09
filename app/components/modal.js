"use client";

import { Link, X } from "lucide-react";
import { useEffect } from "react";

// Function to extract the domain from the URL
const getDomainName = (url) => {
  const domain = new URL(url).hostname;
  return domain.replace('www.', '');
};

export default function Modal({ post, onClose }) {
  // Close modal when Escape key is pressed
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  // Prevent scrolling of the background when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  // Stop propagation to prevent closing when clicking inside the modal
  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 flex justify-center items-start z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 p-6 rounded-lg max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto mt-4"
        onClick={handleModalClick}
      >
        <div className="flex justify-between items-center mb-4">
          <p className="text-gray-400">{new Date().toLocaleDateString()}</p>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <h2 className="text-2xl font-bold mb-4">{post.title}</h2>
        <ul className="text-gray-200 ms-4 flex flex-col gap-2 font-extralight">
          {post.contents.map((bulletPoint, index) => (
            <li className="list-disc" key={index}>
              {bulletPoint}
            </li>
          ))}
        </ul>
        <footer className="text-gray-300 text-xs mt-4">
          <p>Fuentes:</p>
          {post.sources.map((source, index) => (
            <div key={index} className="mb-1 mt-2 flex items-center gap-2">
              <Link size={16} className="text-blue-300" />
              <a
                href={source}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-300 hover:underline"
              >
                {getDomainName(source)}
              </a>
            </div>
          ))}
        </footer>
      </div>
    </div>
  );
}

