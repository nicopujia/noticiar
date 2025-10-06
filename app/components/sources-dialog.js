"use client";

import { ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// Function to extract the domain from the URL
const getDomainName = (url) => {
  try {
    const domain = new URL(url).hostname;
    return domain.replace("www.", "");
  } catch {
    return url;
  }
};

export default function SourcesDialog({ post, open, onOpenChange }) {
  if (!post && !open) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={() => onOpenChange(false)}
          />

          {/* Dialog Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] z-50 w-[calc(100%-2rem)] max-w-md max-h-[85vh] overflow-hidden bg-zinc-900/95 backdrop-blur-xl border border-zinc-800/50 rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-800/50">
              <h2 className="text-xl font-semibold text-white">Fuentes</h2>
              <button
                onClick={() => onOpenChange(false)}
                className="rounded-full p-2 hover:bg-zinc-800/50 transition-colors"
              >
                <X className="h-5 w-5 text-zinc-400" />
                <span className="sr-only">Close</span>
              </button>
            </div>

            {/* Sources list */}
            <div className="overflow-y-auto max-h-[calc(85vh-5rem)] px-3 py-4">
              <div className="space-y-2">
                {post?.sources.map((source, index) => (
                  <motion.a
                    key={index}
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, x: -1000 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: index * 0.08,
                      duration: 0.1,
                      ease: "easeOut",
                    }}
                    className="group flex items-center gap-3 px-4 py-3.5 bg-zinc-800/30 hover:bg-zinc-800/60 border border-zinc-800/50 hover:border-zinc-700/50 rounded-xl transition-all duration-200"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center border border-blue-500/20">
                      <ExternalLink className="h-5 w-5 text-blue-400" />
                    </div>
                    <p className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors truncate flex-1">
                      {getDomainName(source)}
                    </p>
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
