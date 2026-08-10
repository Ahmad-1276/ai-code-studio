'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, Cpu, Check, Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface Model {
  id: string;
  provider: string;
  name: string;
  context_length: number;
  free: boolean;
}

interface ModelSelectorProps {
  selectedModel: string;
  onSelect: (modelId: string) => void;
}

export function ModelSelector({ selectedModel, onSelect }: ModelSelectorProps) {
  const [models, setModels] = useState<Model[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const res = await fetch('/api/models');
      const data = await res.json();
      if (Array.isArray(data)) {
        setModels(data);
        if (data.length > 0 && !selectedModel) {
          onSelect(data[0].id);
        }
      } else {
        setModels([]);
      }
    } catch {
      // Fallback models
      setModels([
        { id: 'llama-3.3-70b-versatile', provider: 'groq', name: 'Llama 3.3 70B', context_length: 131072, free: true },
        { id: 'llama-3.1-8b-instant', provider: 'groq', name: 'Llama 3.1 8B', context_length: 131072, free: true },
        { id: 'openai/gpt-oss-120b', provider: 'groq', name: 'GPT-OSS 120B', context_length: 131072, free: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const currentModel = Array.isArray(models)
    ? models.find((m) => m.id === selectedModel)
    : undefined;

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'groq':
        return 'text-green-400';
      case 'openrouter':
        return 'text-blue-400';
      default:
        return 'text-editor-text/60';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-1 px-2 py-1 text-xs text-editor-text/60">
        <Loader2 size={12} className="animate-spin" />
        <span>Loading models...</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2 py-1 text-xs hover:bg-editor-active rounded"
      >
        <Cpu size={12} className="text-editor-accent" />
        <span className="max-w-32 truncate">
          {currentModel?.name || 'Select Model'}
        </span>
        <ChevronDown size={10} className={clsx('transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full right-0 mt-1 w-64 bg-editor-sidebar border border-editor-border rounded-lg shadow-xl z-50 py-1">
            <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-editor-text/40 border-b border-editor-border">
              Free Models
            </div>
            {Array.isArray(models) ? models.map((model) => (
              <button
                key={model.id}
                onClick={() => {
                  onSelect(model.id);
                  setIsOpen(false);
                }}
                className={clsx(
                  'w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-editor-active',
                  selectedModel === model.id && 'bg-editor-active'
                )}
              >
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-1.5">
                    <span>{model.name}</span>
                    <span className={clsx('text-[10px]', getProviderColor(model.provider))}>
                      {model.provider}
                    </span>
                  </div>
                  <div className="text-[10px] text-editor-text/40">
                    Context: {(model.context_length / 1000).toFixed(0)}K
                  </div>
                </div>
                {selectedModel === model.id && (
                  <Check size={12} className="text-editor-accent" />
                )}
              </button>
            )) : (
              <div className="px-3 py-2 text-xs text-editor-text/40">No models available</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
