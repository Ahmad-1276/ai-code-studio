'use client';

import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useEditorStore } from '@/hooks/useEditorStore';
import { Loader2, Play, Square, Terminal } from 'lucide-react';
import clsx from 'clsx';

interface EditorProps {
  path: string;
  content: string;
  language: string;
}

interface ExecutionResult {
  output: string;
  error: string | null;
  exit_code: number;
  duration_ms: number;
}

const EXECUTABLE_LANGUAGES = ['python', 'javascript', 'typescript', 'bash', 'shell'];

export function CodeEditor({ path, content, language }: EditorProps) {
  const { updateFile, files } = useEditorStore();
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [showOutput, setShowOutput] = useState(false);

  const currentFile = files.find((f) => f.path === path);
  const canRun = EXECUTABLE_LANGUAGES.includes(language);

  const handleChange = (value: string | undefined) => {
    if (value !== undefined) {
      updateFile(path, value);
    }
  };

  const handleRun = async () => {
    if (!canRun || isRunning) return;

    setIsRunning(true);
    setShowOutput(true);
    setResult(null);

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: content,
          language: language,
          timeout: 10,
        }),
      });

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setResult({
        output: '',
        error: 'Failed to execute code. Is the backend running?',
        exit_code: 1,
        duration_ms: 0,
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleStop = () => {
    setIsRunning(false);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Tab bar */}
      <div className="flex items-center justify-between bg-editor-sidebar border-b border-editor-border">
        <div className="flex items-center">
          <div className="flex items-center gap-2 px-3 py-2 bg-editor-bg border-r border-editor-border">
            <span className="text-xs text-editor-text">{path.split('/').pop()}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-editor-active text-editor-text/60">
              {language}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 px-2">
          {canRun && (
            <button
              onClick={isRunning ? handleStop : handleRun}
              className={clsx(
                'flex items-center gap-1.5 px-2.5 py-1 text-xs rounded',
                isRunning
                  ? 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
                  : 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
              )}
              title={isRunning ? 'Stop' : 'Run Code'}
            >
              {isRunning ? (
                <>
                  <Square size={12} />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play size={12} />
                  <span>Run</span>
                </>
              )}
            </button>
          )}
          {result && (
            <button
              onClick={() => setShowOutput(!showOutput)}
              className={clsx(
                'flex items-center gap-1 px-2 py-1 text-xs rounded',
                showOutput ? 'bg-editor-active text-editor-accent' : 'text-editor-text/60 hover:bg-editor-active'
              )}
            >
              <Terminal size={12} />
              <span>Output</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor */}
      <div className={clsx('flex-1', showOutput && result && 'h-1/2')}>
        <Editor
          height="100%"
          language={language}
          value={content}
          onChange={handleChange}
          theme="vs-dark"
          path={path}
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', Menlo, Monaco, monospace",
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            padding: { top: 10 },
          }}
          loading={
            <div className="flex items-center justify-center h-full bg-editor-bg">
              <Loader2 className="animate-spin text-editor-accent" size={24} />
            </div>
          }
        />
      </div>

      {/* Output panel */}
      {showOutput && (
        <div className="h-32 border-t border-editor-border bg-editor-bg flex flex-col">
          <div className="flex items-center justify-between px-3 py-1 bg-editor-sidebar border-b border-editor-border">
            <span className="text-[10px] uppercase tracking-wider text-editor-text/60">
              Output
            </span>
            {result && (
              <div className="flex items-center gap-2 text-[10px]">
                <span className={result.exit_code === 0 ? 'text-green-400' : 'text-red-400'}>
                  Exit: {result.exit_code}
                </span>
                <span className="text-editor-text/40">
                  {result.duration_ms}ms
                </span>
              </div>
            )}
          </div>
          <div className="flex-1 overflow-auto p-2 font-mono text-xs">
            {isRunning ? (
              <div className="flex items-center gap-2 text-editor-text/60">
                <Loader2 size={12} className="animate-spin" />
                <span>Running...</span>
              </div>
            ) : result ? (
              <>
                {result.output && (
                  <pre className="text-editor-text whitespace-pre-wrap">{result.output}</pre>
                )}
                {result.error && (
                  <pre className="text-red-400 whitespace-pre-wrap">{result.error}</pre>
                )}
                {!result.output && !result.error && (
                  <span className="text-editor-text/40">No output</span>
                )}
              </>
            ) : (
              <span className="text-editor-text/40">Click Run to execute code</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
