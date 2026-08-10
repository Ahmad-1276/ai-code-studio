'use client';

import { useState, useCallback } from 'react';
import { useEditorStore } from '@/hooks/useEditorStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { Sidebar } from '@/components/Sidebar';
import { CodeEditor } from '@/components/Editor';
import { ChatPanel } from '@/components/ChatPanel';
import { Toolbar } from '@/components/Toolbar';
import { TerminalPanel } from '@/components/TerminalPanel';
import { SettingsPanel } from '@/components/SettingsPanel';
import { FileSearch } from '@/components/FileSearch';

export default function Home() {
  const [chatOpen, setChatOpen] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editorSettings, setEditorSettings] = useState({
    theme: 'dark' as const,
    fontSize: 'medium' as const,
    tabSize: 2,
    wordWrap: true,
    minimap: true,
    lineNumbers: true,
    autoSave: true,
  });

  const { activeFile, files, createFile, setActiveFile } = useEditorStore();

  const currentFile = files.find((f) => f.path === activeFile);

  const handleNewFile = useCallback(() => {
    const name = prompt('Enter file name:');
    if (name) {
      createFile(name, '');
    }
  }, [createFile]);

  const handleSave = useCallback(() => {
    // Files are auto-saved in store, could add export here
    console.log('Save triggered');
  }, []);

  const handleRun = useCallback(() => {
    // Run is handled in Editor component
  }, []);

  useKeyboardShortcuts({
    onNewFile: handleNewFile,
    onSave: handleSave,
    onSearch: () => setSearchOpen(true),
    onToggleSidebar: () => setSidebarOpen(!sidebarOpen),
    onToggleTerminal: () => setTerminalOpen(!terminalOpen),
    onToggleChat: () => setChatOpen(!chatOpen),
    onSettings: () => setSettingsOpen(true),
    onRun: handleRun,
  });

  return (
    <div className="flex flex-col h-screen bg-editor-bg">
      <Toolbar
        onToggleChat={() => setChatOpen(!chatOpen)}
        chatOpen={chatOpen}
        onToggleTerminal={() => setTerminalOpen(!terminalOpen)}
        terminalOpen={terminalOpen}
        onSearch={() => setSearchOpen(true)}
      />
      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && <Sidebar />}
        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="flex-1 overflow-hidden">
              {activeFile ? (
                <CodeEditor
                  key={activeFile}
                  path={activeFile}
                  content={currentFile?.content || ''}
                  language={currentFile?.language || 'javascript'}
                />
              ) : (
                <div className="flex items-center justify-center h-full text-editor-text/50">
                  <div className="text-center">
                    <h1 className="text-3xl font-bold mb-2">Ah Codes</h1>
                    <p className="text-sm">Free AI-powered coding assistant</p>
                    <p className="text-xs mt-4 text-editor-text/30">
                      Open a file from the sidebar or create a new one
                    </p>
                    <div className="mt-6 text-[10px] text-editor-text/20 space-y-1">
                      <p>Ctrl+N: New File | Ctrl+Shift+F: Search | Ctrl+,: Settings</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <TerminalPanel
              isOpen={terminalOpen}
              onToggle={() => setTerminalOpen(!terminalOpen)}
            />
          </div>
          {chatOpen && <ChatPanel />}
        </div>
      </div>

      {/* Modals */}
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSettingsChange={setEditorSettings}
      />
      <FileSearch
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        files={files}
        onFileSelect={setActiveFile}
      />
    </div>
  );
}
