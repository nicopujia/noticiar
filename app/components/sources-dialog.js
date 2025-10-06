"use client";

import { Link } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";

// Function to extract the domain from the URL
const getDomainName = (url) => {
  const domain = new URL(url).hostname;
  return domain.replace("www.", "");
};

export default function SourcesDialog({ post, open, onOpenChange }) {
  if (!post) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mb-2">
          <DialogTitle>Fuentes</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 mt-4">
          {post.sources.map((source, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded"
            >
              <Link size={18} className="text-blue-300 flex-shrink-0" />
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
