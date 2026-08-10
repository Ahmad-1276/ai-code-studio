'use client';

import { Code, MessageSquare, Terminal as TerminalIcon, Settings, Search, Zap } from 'lucide-react';

interface ToolbarProps {
  onToggleChat: () => void;
  chatOpen: boolean;
  onToggleTerminal: () => void;
  terminalOpen: boolean;
  onSearch: () => void;
}

export function Toolbar({ onToggleChat, chatOpen, onToggleTerminal, terminalOpen, onSearch }: ToolbarProps) {
  return (
    <div className="flex items-center justify-between px-3 py-1.5 bg-editor-sidebar border-b border-editor-border">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Code size={18} className="text-editor-accent" />
          <span className="text-sm font-semibold">Ah Codes</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-editor-text/40">
          <Zap size={10} className="text-yellow-500" />
          <span>Free Models</span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={onSearch}
          className="p-1.5 rounded hover:bg-editor-active text-editor-text/60"
          title="Search Files (Ctrl+Shift+F)"
        >
          <Search size={16} />
        </button>
        <button
          onClick={onToggleTerminal}
          className={`p-1.5 rounded hover:bg-editor-active ${
            terminalOpen ? 'text-editor-accent' : 'text-editor-text/60'
          }`}
          title="Toggle Terminal (Ctrl+J)"
        >
          <TerminalIcon size={16} />
        </button>
        <button
          onClick={onToggleChat}
          className={`p-1.5 rounded hover:bg-editor-active ${
            chatOpen ? 'text-editor-accent' : 'text-editor-text/60'
          }`}
          title="Toggle Chat (Ctrl+Shift+C)"
        >
          <MessageSquare size={16} />
        </button>
        <button
          className="p-1.5 rounded hover:bg-editor-active text-editor-text/60"
          title="Settings (Ctrl+,)"
        >
          <Settings size={16} />
        </button>
      </div>
    </div>
  );
}
