'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Maximize2, Minimize2 } from 'lucide-react';
import '@xterm/xterm/css/xterm.css';

interface TerminalPanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function TerminalPanel({ isOpen, onToggle }: TerminalPanelProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const terminalInstance = useRef<any>(null);
  const fitAddon = useRef<any>(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isOpen || !terminalRef.current || !isReady) return;

    let disposed = false;
    let term: any = null;

    const initTerminal = async () => {
      try {
        const { Terminal } = await import('@xterm/xterm');
        const { FitAddon } = await import('@xterm/addon-fit');

        if (disposed || !terminalRef.current) return;

        const newTerm = new Terminal({
          theme: {
            background: '#1e1e1e',
            foreground: '#cccccc',
            cursor: '#ffffff',
            selection: '#264f78',
            black: '#000000',
            red: '#cd3131',
            green: '#0dbc79',
            yellow: '#e5e510',
            blue: '#2472c8',
            magenta: '#bc3fbc',
            cyan: '#11a8cd',
            white: '#e5e5e5',
          },
          fontFamily: "'JetBrains Mono', 'Fira Code', Menlo, monospace",
          fontSize: 13,
          cursorBlink: true,
          lineHeight: 1.2,
          scrollback: 1000,
        });

        const fit = new FitAddon();
        newTerm.loadAddon(fit);
        newTerm.open(terminalRef.current);
        fit.fit();

        newTerm.writeln('\x1b[1;32mAh Codes Terminal\x1b[0m');
        newTerm.writeln('\x1b[90mType commands below.\x1b[0m');
        newTerm.writeln('');

        let currentLine = '';
        newTerm.onData((data: string) => {
          const code = data.charCodeAt(0);

          if (code === 13) {
            newTerm.writeln('');
            if (currentLine.trim()) {
              processCommand(currentLine.trim(), newTerm);
            }
            currentLine = '';
            newTerm.write('$ ');
          } else if (code === 127) {
            if (currentLine.length > 0) {
              currentLine = currentLine.slice(0, -1);
              newTerm.write('\b \b');
            }
          } else {
            currentLine += data;
            newTerm.write(data);
          }
        });

        newTerm.write('$ ');

        terminalInstance.current = newTerm;
        fitAddon.current = fit;
        term = newTerm;
      } catch (err) {
        console.error('Failed to initialize terminal:', err);
      }
    };

    initTerminal();

    const handleResize = () => {
      if (fitAddon.current) {
        fitAddon.current.fit();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      if (terminalInstance.current) {
        terminalInstance.current.dispose();
        terminalInstance.current = null;
      }
    };
  }, [isOpen, isReady]);

  const processCommand = (cmd: string, term: any) => {
    const commands: Record<string, (args: string[]) => void> = {
      help: () => {
        term.writeln('Available commands:');
        term.writeln('  help     - Show this help');
        term.writeln('  clear    - Clear terminal');
        term.writeln('  echo     - Echo text');
        term.writeln('  date     - Show current date');
        term.writeln('  about    - About Ah Codes');
      },
      clear: () => {
        term.clear();
      },
      echo: (args: string[]) => {
        term.writeln(args.join(' '));
      },
      date: () => {
        term.writeln(new Date().toString());
      },
      about: () => {
        term.writeln('\x1b[1;34mAh Codes\x1b[0m - Free AI-powered coding assistant');
        term.writeln('Version: 0.1.0');
        term.writeln('Models: Llama 3.1, Mixtral (via Groq)');
      },
    };

    const [command, ...args] = cmd.split(' ');
    if (commands[command]) {
      commands[command](args);
    } else {
      term.writeln(`\x1b[31mCommand not found: ${command}\x1b[0m`);
      term.writeln(`\x1b[90mType 'help' for available commands\x1b[0m`);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={`bg-editor-bg border-t border-editor-border flex flex-col ${
        isMaximized ? 'absolute inset-0 z-50' : 'h-48'
      }`}
    >
      <div className="flex items-center justify-between px-3 py-1 bg-editor-sidebar border-b border-editor-border">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-editor-text/60">
            Terminal
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMaximized(!isMaximized)}
            className="p-1 hover:bg-editor-active rounded"
            title={isMaximized ? 'Minimize' : 'Maximize'}
          >
            {isMaximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
          <button
            onClick={onToggle}
            className="p-1 hover:bg-editor-active rounded"
            title="Close"
          >
            <X size={12} />
          </button>
        </div>
      </div>
      <div ref={terminalRef} className="flex-1 p-1" />
    </div>
  );
}
