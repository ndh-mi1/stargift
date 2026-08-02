"use client";

import { useState } from "react";
import { Share2, Check, Twitter, Facebook, Link as LinkIcon } from "lucide-react";
import BorderGlow from "@/components/BorderGlow";

interface ShareButtonProps {
  url: string;
  title: string;
}

export default function ShareButton({ url, title }: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  };

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-gold-400 hover:text-gold-300"
        title="Share"
      >
        <Share2 className="w-5 h-5" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-48 z-50">
            <BorderGlow
              className="bg-space-900 border border-white/10 rounded-lg shadow-xl overflow-hidden"
              glowColor="201 168 76"
              borderRadius={8}
            >
              <div className="flex flex-col p-1">
                <button
                  onClick={() => {
                    handleCopy();
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors text-left w-full rounded"
                >
                  {copied ? <Check className="w-4 h-4 text-green-400" /> : <LinkIcon className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy Link"}
                </button>
                <a
                  href={shareLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors w-full rounded"
                >
                  <Twitter className="w-4 h-4 text-blue-400" />
                  Twitter
                </a>
                <a
                  href={shareLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors w-full rounded"
                >
                  <Facebook className="w-4 h-4 text-blue-600" />
                  Facebook
                </a>
              </div>
            </BorderGlow>
          </div>
        </>
      )}
    </div>
  );
}
