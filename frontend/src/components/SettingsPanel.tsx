'use client';

import { useState, useEffect } from 'react';
import { X, Moon, Sun, Monitor, Keyboard, Info } from 'lucide-react';
import clsx from 'clsx';

type Theme = 'dark' | 'light' | 'system';
type FontSize = 'small' | 'medium' | 'large';

interface Settings {
  theme: Theme;
  fontSize: FontSize;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  lineNumbers: boolean;
  autoSave: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  fontSize: 'medium',
  tabSize: 2,
  wordWrap: true,
  minimap: true,
  lineNumbers: true,
  autoSave: true,
};

const STORAGE_KEY = 'ai-code-studio-settings';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange: (settings: Settings) => void;
}

export function SettingsPanel({ isOpen, onClose, onSettingsChange }: SettingsPanelProps) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<'appearance' | 'editor' | 'shortcuts' | 'about'>('appearance');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      } catch {
        // Use defaults
      }
    }
  }, []);

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
    onSettingsChange(newSettings);
  };

  if (!isOpen) return null;

  const fontSizeMap = {
    small: 12,
    medium: 14,
    large: 16,
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-80 bg-editor-sidebar border-l border-editor-border z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-editor-border">
          <h2 className="text-sm font-semibold">Settings</h2>
          <button onClick={onClose} className="p-1 hover:bg-editor-active rounded">
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-editor-border">
          {(['appearance', 'editor', 'shortcuts', 'about'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                'flex-1 px-2 py-2 text-xs capitalize',
                activeTab === tab
                  ? 'border-b-2 border-editor-accent text-editor-accent'
                  : 'text-editor-text/60 hover:text-editor-text'
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'appearance' && (
            <div className="space-y-4">
              {/* Theme */}
              <div>
                <label className="text-xs text-editor-text/60 block mb-2">Theme</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'dark', icon: Moon, label: 'Dark' },
                    { id: 'light', icon: Sun, label: 'Light' },
                    { id: 'system', icon: Monitor, label: 'System' },
                  ] as const).map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => updateSetting('theme', theme.id)}
                      className={clsx(
                        'flex flex-col items-center gap-1 p-2 rounded border',
                        settings.theme === theme.id
                          ? 'border-editor-accent bg-editor-accent/10'
                          : 'border-editor-border hover:bg-editor-active'
                      )}
                    >
                      <theme.icon size={16} />
                      <span className="text-[10px]">{theme.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size */}
              <div>
                <label className="text-xs text-editor-text/60 block mb-2">
                  Font Size: {fontSizeMap[settings.fontSize]}px
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['small', 'medium', 'large'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => updateSetting('fontSize', size)}
                      className={clsx(
                        'px-2 py-1.5 rounded border text-xs capitalize',
                        settings.fontSize === size
                          ? 'border-editor-accent bg-editor-accent/10'
                          : 'border-editor-border hover:bg-editor-active'
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'editor' && (
            <div className="space-y-4">
              {/* Tab Size */}
              <div>
                <label className="text-xs text-editor-text/60 block mb-2">
                  Tab Size: {settings.tabSize}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[2, 4, 8].map((size) => (
                    <button
                      key={size}
                      onClick={() => updateSetting('tabSize', size)}
                      className={clsx(
                        'px-2 py-1.5 rounded border text-xs',
                        settings.tabSize === size
                          ? 'border-editor-accent bg-editor-accent/10'
                          : 'border-editor-border hover:bg-editor-active'
                      )}
                    >
                      {size} spaces
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              {[
                { key: 'wordWrap' as const, label: 'Word Wrap' },
                { key: 'minimap' as const, label: 'Minimap' },
                { key: 'lineNumbers' as const, label: 'Line Numbers' },
                { key: 'autoSave' as const, label: 'Auto Save' },
              ].map((toggle) => (
                <div key={toggle.key} className="flex items-center justify-between">
                  <span className="text-xs">{toggle.label}</span>
                  <button
                    onClick={() => updateSetting(toggle.key, !settings[toggle.key])}
                    className={clsx(
                      'w-8 h-4 rounded-full transition-colors',
                      settings[toggle.key] ? 'bg-editor-accent' : 'bg-editor-border'
                    )}
                  >
                    <div
                      className={clsx(
                        'w-3 h-3 rounded-full bg-white transition-transform',
                        settings[toggle.key] ? 'translate-x-4.5' : 'translate-x-0.5'
                      )}
                    />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'shortcuts' && (
            <div className="space-y-2">
              {[
                { keys: ['Ctrl', 'S'], desc: 'Save file' },
                { keys: ['Ctrl', 'N'], desc: 'New file' },
                { keys: ['Ctrl', 'Shift', 'F'], desc: 'Search files' },
                { keys: ['Ctrl', 'B'], desc: 'Toggle sidebar' },
                { keys: ['Ctrl', 'J'], desc: 'Toggle terminal' },
                { keys: ['Ctrl', 'Shift', 'C'], desc: 'Toggle chat' },
                { keys: ['Ctrl', 'Enter'], desc: 'Run code' },
                { keys: ['Ctrl', ','], desc: 'Open settings' },
                { keys: ['Ctrl', 'W'], desc: 'Close file' },
                { keys: ['Ctrl', 'F'], desc: 'Find in file' },
              ].map((shortcut) => (
                <div key={shortcut.desc} className="flex items-center justify-between py-1">
                  <span className="text-xs text-editor-text/80">{shortcut.desc}</span>
                  <div className="flex items-center gap-1">
                    {shortcut.keys.map((key, i) => (
                      <span key={i}>
                        <kbd className="px-1.5 py-0.5 bg-editor-active border border-editor-border rounded text-[10px]">
                          {key}
                        </kbd>
                        {i < shortcut.keys.length - 1 && <span className="text-editor-text/30 mx-0.5">+</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-4 text-xs text-editor-text/80">
              <div className="flex items-center gap-2">
                <Info size={16} className="text-editor-accent" />
                <span className="font-semibold text-sm text-editor-text">AI Code Studio</span>
              </div>
              <p>Version: 0.1.0</p>
              <p>A free AI-powered coding assistant with support for multiple free models.</p>
              <div className="pt-2 border-t border-editor-border">
                <p className="font-semibold mb-1">Tech Stack:</p>
                <ul className="list-disc list-inside space-y-0.5 text-editor-text/60">
                  <li>Next.js 14 (Frontend)</li>
                  <li>FastAPI (Backend)</li>
                  <li>Monaco Editor</li>
                  <li>xterm.js</li>
                  <li>Tailwind CSS</li>
                </ul>
              </div>
              <div className="pt-2 border-t border-editor-border">
                <p className="font-semibold mb-1">Free Models:</p>
                <ul className="list-disc list-inside space-y-0.5 text-editor-text/60">
                  <li>Groq: Llama 3.1, Mixtral</li>
                  <li>OpenRouter: Llama, Gemma</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
