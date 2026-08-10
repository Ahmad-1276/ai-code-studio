'use client';

import { useState } from 'react';
import { useEditorStore } from '@/hooks/useEditorStore';
import {
  FolderPlus,
  FilePlus,
  ChevronDown,
  ChevronRight,
  File,
  Folder,
  FolderOpen,
  Trash2,
  Edit3,
  X,
  Check,
} from 'lucide-react';
import clsx from 'clsx';

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  language?: string;
}

function FileTreeItem({
  node,
  depth = 0,
}: {
  node: FileNode;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(node.name);
  const { activeFile, setActiveFile, deleteFile, renameFile } = useEditorStore();

  const handleClick = () => {
    if (node.type === 'file') {
      setActiveFile(node.path);
    } else {
      setExpanded(!expanded);
    }
  };

  const handleRename = () => {
    if (renameValue && renameValue !== node.name) {
      renameFile(node.path, renameValue);
    }
    setIsRenaming(false);
  };

  const getLanguageFromFilename = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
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

  return (
    <div>
      <div
        className={clsx(
          'flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-editor-active group text-sm',
          activeFile === node.path && 'bg-editor-active'
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={handleClick}
      >
        {node.type === 'folder' ? (
          <>
            {expanded ? (
              <ChevronDown size={14} className="shrink-0 text-editor-text/60" />
            ) : (
              <ChevronRight size={14} className="shrink-0 text-editor-text/60" />
            )}
            {expanded ? (
              <FolderOpen size={14} className="shrink-0 text-yellow-500" />
            ) : (
              <Folder size={14} className="shrink-0 text-yellow-500" />
            )}
          </>
        ) : (
          <>
            <span className="w-3.5 shrink-0" />
            <File size={14} className="shrink-0 text-editor-text/60" />
          </>
        )}

        {isRenaming ? (
          <div className="flex items-center gap-1 flex-1">
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRename();
                if (e.key === 'Escape') setIsRenaming(false);
              }}
              className="flex-1 bg-editor-bg border border-editor-accent px-1 text-xs outline-none"
              autoFocus
              onClick={(e) => e.stopPropagation()}
            />
            <button onClick={(e) => { e.stopPropagation(); handleRename(); }}>
              <Check size={12} className="text-green-500" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); setIsRenaming(false); }}>
              <X size={12} className="text-red-500" />
            </button>
          </div>
        ) : (
          <span className="flex-1 truncate">{node.name}</span>
        )}

        {!isRenaming && (
          <div className="hidden group-hover:flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsRenaming(true);
              }}
              className="p-0.5 hover:bg-editor-border rounded"
            >
              <Edit3 size={11} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteFile(node.path);
              }}
              className="p-0.5 hover:bg-editor-border rounded"
            >
              <Trash2 size={11} className="text-red-400" />
            </button>
          </div>
        )}
      </div>
      {node.type === 'folder' && expanded && node.children?.map((child) => (
        <FileTreeItem key={child.path} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export function Sidebar() {
  const { files, createFile, createFolder } = useEditorStore();
  const [isCreating, setIsCreating] = useState<'file' | 'folder' | null>(null);
  const [newName, setNewName] = useState('');

  const buildFileTree = (files: Array<{ path: string; content: string; language: string }>): FileNode[] => {
    const root: FileNode[] = [];
    const map: Record<string, FileNode> = {};

    files.forEach((file) => {
      const parts = file.path.split('/');
      let currentPath = '';

      parts.forEach((part, index) => {
        currentPath = currentPath ? `${currentPath}/${part}` : part;
        const isFile = index === parts.length - 1;

        if (!map[currentPath]) {
          const node: FileNode = {
            name: part,
            path: currentPath,
            type: isFile ? 'file' : 'folder',
            language: isFile ? file.language : undefined,
            children: isFile ? undefined : [],
          };
          map[currentPath] = node;

          if (index === 0) {
            root.push(node);
          } else {
            const parentPath = parts.slice(0, index).join('/');
            map[parentPath]?.children?.push(node);
          }
        }
      });
    });

    return root;
  };

  const handleCreate = () => {
    if (!newName) return;
    if (isCreating === 'file') {
      createFile(newName, '');
    } else {
      createFolder(newName);
    }
    setNewName('');
    setIsCreating(null);
  };

  const fileTree = buildFileTree(files);

  return (
    <div className="w-60 bg-editor-sidebar border-r border-editor-border flex flex-col shrink-0">
      <div className="flex items-center justify-between px-3 py-2 border-b border-editor-border">
        <span className="text-xs font-semibold uppercase tracking-wider text-editor-text/60">
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsCreating('file')}
            className="p-1 hover:bg-editor-active rounded"
            title="New File"
          >
            <FilePlus size={14} />
          </button>
          <button
            onClick={() => setIsCreating('folder')}
            className="p-1 hover:bg-editor-active rounded"
            title="New Folder"
          >
            <FolderPlus size={14} />
          </button>
        </div>
      </div>

      {isCreating && (
        <div className="px-2 py-2 border-b border-editor-border">
          <input
            type="text"
            placeholder={isCreating === 'file' ? 'filename.js' : 'folder name'}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreate();
              if (e.key === 'Escape') setIsCreating(null);
            }}
            className="w-full bg-editor-bg border border-editor-accent px-2 py-1 text-xs outline-none"
            autoFocus
          />
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-1">
        {fileTree.length === 0 ? (
          <div className="px-3 py-4 text-xs text-editor-text/40 text-center">
            No files yet. Create one to get started.
          </div>
        ) : (
          fileTree.map((node) => <FileTreeItem key={node.path} node={node} />)
        )}
      </div>
    </div>
  );
}
