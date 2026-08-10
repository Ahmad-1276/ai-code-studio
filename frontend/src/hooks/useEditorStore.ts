'use client';

import { create } from 'zustand';

interface FileItem {
  path: string;
  content: string;
  language: string;
}

interface EditorState {
  files: FileItem[];
  activeFile: string | null;
  setActiveFile: (path: string) => void;
  createFile: (path: string, content?: string) => void;
  createFolder: (path: string) => void;
  updateFile: (path: string, content: string) => void;
  deleteFile: (path: string) => void;
  renameFile: (oldPath: string, newName: string) => void;
}

const getLanguageFromPath = (path: string): string => {
  const ext = path.split('.').pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    html: 'html',
    css: 'css',
    json: 'json',
    md: 'markdown',
    txt: 'plaintext',
  };
  return langMap[ext || ''] || 'plaintext';
};

const defaultFiles: FileItem[] = [
  {
    path: 'index.js',
    content: `// Welcome to AI Code Studio!
// This is a free AI-powered coding assistant.

function greet(name) {
  return \`Hello, \${name}! Welcome to AI Code Studio.\`;
}

console.log(greet('World'));

// Try editing this file and asking AI for help!
`,
    language: 'javascript',
  },
  {
    path: 'src/utils.py',
    content: `# Python utilities
def fibonacci(n):
    """Generate fibonacci sequence up to n terms."""
    a, b = 0, 1
    result = []
    for _ in range(n):
        result.append(a)
        a, b = b, a + b
    return result

if __name__ == "__main__":
    print(fibonacci(10))
`,
    language: 'python',
  },
  {
    path: 'README.md',
    content: `# AI Code Studio

A free AI-powered coding assistant with support for multiple free models.

## Features

- Monaco Editor (VS Code engine)
- File explorer with CRUD operations
- AI chat with code context
- Multiple free model support

## Getting Started

1. Open or create files in the explorer
2. Use the chat panel to ask AI for help
3. AI has context of your current file

## Free Models

- Groq (Llama 3.1)
- OpenRouter (various free models)
- Together AI
`,
    language: 'markdown',
  },
];

export const useEditorStore = create<EditorState>((set, get) => ({
  files: defaultFiles,
  activeFile: 'index.js',

  setActiveFile: (path) => set({ activeFile: path }),

  createFile: (path, content = '') =>
    set((state) => {
      const exists = state.files.find((f) => f.path === path);
      if (exists) return state;
      return {
        files: [
          ...state.files,
          { path, content, language: getLanguageFromPath(path) },
        ],
        activeFile: path,
      };
    }),

  createFolder: (path) => {
    const placeholder = `${path}/.gitkeep`;
    set((state) => {
      const exists = state.files.find((f) => f.path === placeholder);
      if (exists) return state;
      return {
        files: [
          ...state.files,
          { path: placeholder, content: '', language: 'plaintext' },
        ],
      };
    });
  },

  updateFile: (path, content) =>
    set((state) => ({
      files: state.files.map((f) =>
        f.path === path ? { ...f, content } : f
      ),
    })),

  deleteFile: (path) =>
    set((state) => ({
      files: state.files.filter(
        (f) => f.path !== path && !f.path.startsWith(`${path}/`)
      ),
      activeFile: state.activeFile === path ? null : state.activeFile,
    })),

  renameFile: (oldPath, newName) =>
    set((state) => {
      const parts = oldPath.split('/');
      parts[parts.length - 1] = newName;
      const newPath = parts.join('/');
      return {
        files: state.files.map((f) =>
          f.path === oldPath
            ? { ...f, path: newPath, language: getLanguageFromPath(newPath) }
            : f
        ),
        activeFile: state.activeFile === oldPath ? newPath : state.activeFile,
      };
    }),
}));
