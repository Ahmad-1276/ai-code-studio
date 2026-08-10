'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, File, Folder } from 'lucide-react';
import clsx from 'clsx';

interface FileSearchProps {
  isOpen: boolean;
  onClose: () => void;
  files: Array<{ path: string; content: string; language: string }>;
  onFileSelect: (path: string) => void;
}

export function FileSearch({ isOpen, onClose, files, onFileSelect }: FileSearchProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredFiles = files.filter((file) =>
    file.path.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, filteredFiles.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && filteredFiles[selectedIndex]) {
      onFileSelect(filteredFiles[selectedIndex].path);
      onClose();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-50" onClick={onClose} />
      <div className="fixed top-20 left-1/2 -translate-x-1/2 w-[500px] max-h-[400px] bg-editor-sidebar border border-editor-border rounded-lg shadow-2xl z-50 overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-2 px-3 py-2 border-b border-editor-border">
          <Search size={14} className="text-editor-text/40" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search files..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <button onClick={onClose} className="p-0.5 hover:bg-editor-active rounded">
            <X size={14} className="text-editor-text/40" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[320px] overflow-y-auto">
          {filteredFiles.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-editor-text/40">
              {query ? 'No files found' : 'Type to search files...'}
            </div>
          ) : (
            filteredFiles.map((file, index) => (
              <button
                key={file.path}
                onClick={() => {
                  onFileSelect(file.path);
                  onClose();
                }}
                className={clsx(
                  'w-full flex items-center gap-2 px-3 py-2 text-left',
                  index === selectedIndex ? 'bg-editor-active' : 'hover:bg-editor-active/50'
                )}
              >
                <File size={12} className="text-editor-text/40 shrink-0" />
                <span className="flex-1 text-xs truncate">{file.path}</span>
                <span className="text-[10px] text-editor-text/30">{file.language}</span>
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-3 py-1.5 border-t border-editor-border text-[10px] text-editor-text/40">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
        </div>
      </div>
    </>
  );
}
