// SF Symbols 风格的极简 SVG 图标（仅示意）
import React from 'react';

const stroke = 'currentColor';
const lineProps = { stroke, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

export function IconPlus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path {...lineProps} d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconTrash(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path {...lineProps} d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" />
      <path {...lineProps} d="M10 11v6M14 11v6" />
    </svg>
  );
}

export function IconCheckCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" fill="none" stroke={stroke} strokeWidth={1.8} />
      <path {...lineProps} d="M8.5 12l2.5 2.5L16 9.5" />
    </svg>
  );
}

export function IconCalendar(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" ry="2" fill="none" stroke={stroke} strokeWidth={1.8} />
      <path {...lineProps} d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

export function IconBolt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path {...lineProps} d="M13 2L4 14h6l-1 8 9-12h-6z" />
    </svg>
  );
}
