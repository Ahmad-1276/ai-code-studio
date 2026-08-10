'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useEditorStore } from '@/hooks/useEditorStore';
import { Send, Bot, User, Trash2, Loader2, Copy, Check, ImagePlus, X } from 'lucide-react';
import clsx from 'clsx';
import { v4 as uuidv4 } from 'uuid';
import { ModelSelector } from './ModelSelector';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  model?: string;
  images?: string[];
}

interface AttachedImage {
  id: string;
  dataUrl: string;
  mimeType: string;
}

const STORAGE_KEY = 'ai-code-studio-chat';
const MODEL_KEY = 'ai-code-studio-model';
const VISION_MODEL = 'nvidia/nemotron-nano-12b-v2-vl:free';

export function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [attachedImages, setAttachedImages] = useState<AttachedImage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { activeFile, files } = useEditorStore();

  // Load chat history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const savedModel = localStorage.getItem(MODEL_KEY);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch {
        setMessages([createWelcomeMessage()]);
      }
    } else {
      setMessages([createWelcomeMessage()]);
    }
    if (savedModel) {
      setSelectedModel(savedModel);
    }
  }, []);

  // Save chat history to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  const createWelcomeMessage = (): Message => ({
    id: uuidv4(),
    role: 'assistant',
    content:
      'Hello! I\'m your AI coding assistant. I can help you write, debug, and explain code.\n\n**Tips:**\n- 📎 Attach images with the button (uses Llava vision model)\n- Open a file to give me context\n- Click **Insert** on code blocks to add them to your file',
    timestamp: new Date().toISOString(),
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImages: AttachedImage[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await readFileAsDataURL(file);
      newImages.push({
        id: uuidv4(),
        dataUrl,
        mimeType: file.type,
      });
    }

    setAttachedImages((prev) => [...prev, ...newImages]);
    // Auto-switch to vision model when image attached
    if (newImages.length > 0) {
      setSelectedModel(VISION_MODEL);
      localStorage.setItem(MODEL_KEY, VISION_MODEL);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          readFileAsDataURL(file).then((dataUrl) => {
            setAttachedImages((prev) => [
              ...prev,
              { id: uuidv4(), dataUrl, mimeType: file.type },
            ]);
            setSelectedModel(VISION_MODEL);
            localStorage.setItem(MODEL_KEY, VISION_MODEL);
          });
        }
        break;
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer?.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        readFileAsDataURL(file).then((dataUrl) => {
          setAttachedImages((prev) => [
            ...prev,
            { id: uuidv4(), dataUrl, mimeType: file.type },
          ]);
          setSelectedModel(VISION_MODEL);
          localStorage.setItem(MODEL_KEY, VISION_MODEL);
        });
      }
    });
  };

  const removeImage = (id: string) => {
    setAttachedImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSend = async () => {
    if ((!input.trim() && attachedImages.length === 0) || isLoading) return;

    const hasImage = attachedImages.length > 0;
    const finalModel = hasImage ? VISION_MODEL : selectedModel;

    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: input.trim() || (hasImage ? 'Describe this image' : ''),
      timestamp: new Date().toISOString(),
      images: hasImage ? attachedImages.map((img) => img.dataUrl) : undefined,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setAttachedImages([]);
    setIsLoading(true);

    try {
      const currentFile = files.find((f) => f.path === activeFile);
      const context = currentFile
        ? `\n\nCurrent file: ${activeFile}\n\`\`\`${currentFile.language}\n${currentFile.content}\n\`\`\``
        : '';

      const apiMessages = updatedMessages.map((m, index) => {
        let content: any = m.content;
        if (m.images && m.images.length > 0) {
          content = [
            { type: 'text', text: m.content + (index === updatedMessages.length - 1 ? context : '') },
            ...m.images.map((dataUrl) => ({
              type: 'image_url',
              image_url: { url: dataUrl },
            })),
          ];
        } else if (m.role === 'user' && index === updatedMessages.length - 1) {
          content = m.content + context;
        }
        return { role: m.role, content };
      });

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          model: finalModel || undefined,
        }),
      });

      const data = await response.json();

      // Check for image input error
      const errorText = JSON.stringify(data).toLowerCase();
      if (
        errorText.includes('image input') ||
        errorText.includes('cannot read') ||
        errorText.includes('does not support image')
      ) {
        const errorMessage: Message = {
          id: uuidv4(),
          role: 'assistant',
          content: '🖼️ **Image Not Supported**\n\nThe selected model cannot process images.\n\n**Fix:** Use the model selector (top right) and pick **"Llava 7B (Vision)"**\n\n**Or just describe the image in text!**',
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMessage]);
        setIsLoading(false);
        return;
      }

      const assistantMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: data.content || data.detail || 'Sorry, I could not process your request.',
        timestamp: new Date().toISOString(),
        model: data.model,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const errorMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: 'Error: Could not connect to the AI service. Please check your connection and API keys.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    const welcome = createWelcomeMessage();
    setMessages([welcome]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const copyMessage = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const insertCode = (code: string) => {
    if (activeFile) {
      const currentFile = files.find((f) => f.path === activeFile);
      if (currentFile) {
        useEditorStore.getState().updateFile(activeFile, currentFile.content + '\n' + code);
      }
    }
  };

  const formatMessage = (content: string, messageId: string) => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).split('\n');
        const lang = lines[0] || 'code';
        const code = lines.slice(1).join('\n');
        return (
          <div key={i} className="my-2 rounded overflow-hidden border border-editor-border">
            <div className="flex items-center justify-between px-3 py-1.5 bg-editor-active text-xs">
              <span className="text-editor-text/60">{lang}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyMessage(messageId + '-' + i, code)}
                  className="text-editor-text/60 hover:text-editor-text"
                >
                  {copiedId === messageId + '-' + i ? <Check size={11} /> : <Copy size={11} />}
                </button>
                <button
                  onClick={() => insertCode(code)}
                  className="text-editor-accent hover:underline"
                >
                  Insert
                </button>
              </div>
            </div>
            <pre className="p-3 bg-editor-bg text-sm overflow-x-auto">
              <code>{code}</code>
            </pre>
          </div>
        );
      }
      const formatted = part
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code class="bg-editor-bg px-1 rounded text-xs">$1</code>');
      return <p key={i} className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: formatted }} />;
    });
  };

  return (
    <div className="w-80 bg-editor-sidebar border-l border-editor-border flex flex-col shrink-0">
      <div className="flex items-center justify-between px-3 py-2 border-b border-editor-border">
        <div className="flex items-center gap-2">
          <Bot size={14} className="text-editor-accent" />
          <span className="text-xs font-semibold uppercase tracking-wider text-editor-text/60">
            AI Chat
          </span>
        </div>
        <div className="flex items-center gap-1">
          <ModelSelector
            selectedModel={selectedModel}
            onSelect={(id) => {
              setSelectedModel(id);
              localStorage.setItem(MODEL_KEY, id);
            }}
          />
          <button
            onClick={clearChat}
            className="p-1 hover:bg-editor-active rounded"
            title="Clear chat"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={clsx(
              'flex gap-2',
              msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            )}
          >
            <div
              className={clsx(
                'w-6 h-6 rounded-full flex items-center justify-center shrink-0',
                msg.role === 'user' ? 'bg-blue-600' : 'bg-editor-accent'
              )}
            >
              {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
            </div>
            <div
              className={clsx(
                'flex-1 text-sm rounded-lg p-2.5',
                msg.role === 'user'
                  ? 'bg-blue-600/20 border border-blue-600/30'
                  : 'bg-editor-active border border-editor-border'
              )}
            >
              {msg.images && msg.images.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {msg.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Attached ${idx + 1}`}
                      className="w-20 h-20 object-cover rounded border border-editor-border"
                    />
                  ))}
                </div>
              )}
              {formatMessage(msg.content, msg.id)}
              {msg.model && (
                <p className="text-[9px] text-editor-text/30 mt-1.5">{msg.model}</p>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-2">
            <div className="w-6 h-6 rounded-full bg-editor-accent flex items-center justify-center">
              <Bot size={12} />
            </div>
            <div className="bg-editor-active border border-editor-border rounded-lg p-2.5">
              <Loader2 size={14} className="animate-spin text-editor-accent" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div
        className="p-3 border-t border-editor-border"
        onPaste={handlePaste}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        {attachedImages.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {attachedImages.map((img) => (
              <div key={img.id} className="relative group">
                <img
                  src={img.dataUrl}
                  alt="Attachment"
                  className="w-14 h-14 object-cover rounded border border-editor-border"
                />
                <button
                  onClick={() => removeImage(img.id)}
                  className="absolute -top-1 -right-1 bg-red-600 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageSelect}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="px-2.5 py-2 bg-editor-active rounded hover:bg-editor-border disabled:opacity-50"
            title="Attach image (uses vision model)"
          >
            <ImagePlus size={14} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask me anything... (Ctrl+V to paste image)"
            className="flex-1 bg-editor-bg border border-editor-border rounded px-3 py-2 text-sm outline-none focus:border-editor-accent"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={(!input.trim() && attachedImages.length === 0) || isLoading}
            className="px-3 py-2 bg-editor-accent rounded hover:bg-editor-accent/80 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={14} />
          </button>
        </div>
        <div className="flex items-center justify-between mt-1.5">
          {activeFile && (
            <p className="text-[10px] text-editor-text/40 truncate">
              Context: {activeFile}
            </p>
          )}
          <p className="text-[10px] text-editor-text/30">
            {attachedImages.length > 0 ? '🖼️ Vision mode: Llava' : '📎 Images supported (Llava)'}
          </p>
        </div>
      </div>
    </div>
  );
}
