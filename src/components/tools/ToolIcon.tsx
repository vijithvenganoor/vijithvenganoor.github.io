import React from 'react';
import {
  Braces,
  KeyRound,
  Fingerprint,
  Binary,
  GitCompare,
  Regex,
  ShieldCheck,
  Link2,
  Code2,
  Image as ImageIcon,
  Minimize2,
  Smartphone,
  QrCode,
  PenTool,
  Palette,
  FileImage,
  Scissors,
  FileText,
  CaseSensitive,
  AlignLeft,
  Lock,
  TrendingUp,
  LineChart,
  Clock,
} from 'lucide-react';
import type { ToolDefinition } from '@/lib/toolsRegistry';

const ICON_MAP: Record<ToolDefinition['iconName'], React.ElementType> = {
  Braces,
  KeyRound,
  Fingerprint,
  Binary,
  GitCompare,
  Regex,
  ShieldCheck,
  Link2,
  Code2,
  Image: ImageIcon,
  Minimize2,
  Smartphone,
  QrCode,
  PenTool,
  Palette,
  FileImage,
  Scissors,
  FileText,
  CaseSensitive,
  AlignLeft,
  Lock,
  TrendingUp,
  LineChart,
  Clock,
};

export function ToolIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: ToolDefinition['iconName'];
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Code2;
  return <Icon className={className} />;
}
