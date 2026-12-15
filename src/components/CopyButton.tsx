import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../lib/utils';

interface CopyButtonProps {
  text: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function CopyButton({ text, label = '複製', compact = false, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all cursor-pointer ${
        copied
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-[#E6DDD0] bg-[#FAF7F2] text-[#5B534A] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)]'
      } ${compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs font-medium'} ${className}`}
      title={`複製：${text}`}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? '已複製' : label}</span>
    </button>
  );
}
