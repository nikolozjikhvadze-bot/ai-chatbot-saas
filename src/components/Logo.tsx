import React from 'react';

interface LogoProps {
  variant?: 'full' | 'icon';
  className?: string;
}

export default function Logo({ variant = 'full', className = 'h-8 w-auto' }: LogoProps) {
  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-labelledby="yb-icon-title"
        className={className}
      >
        <title id="yb-icon-title">YourBot Icon</title>
        <defs>
          <linearGradient id="yb-neon-icon" x1="8" y1="10" x2="56" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#7C3AED" />
            <stop offset="0.55" stopColor="#A855F7" />
            <stop offset="1" stopColor="#F472B6" />
          </linearGradient>
          <linearGradient id="yb-visor-icon" x1="16" y1="24" x2="48" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#6366F1" />
            <stop offset="0.55" stopColor="#E879F9" />
            <stop offset="1" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <g transform="translate(-2.4, -4.2) scale(0.70)">
          <path
            d="M19 13H45C50.5 13 54 16.5 54 22V37C54 42.5 50.5 46 45 46H43L46.5 54.5C46.9 55.4 45.9 56.2 45.1 55.6L34.5 46H19C13.5 46 10 42.5 10 37V22C10 16.5 13.5 13 19 13Z"
            stroke="url(#yb-neon-icon)"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path d="M23 13L26 22M41 13L38 22" stroke="url(#yb-neon-icon)" strokeWidth="3.6" strokeLinecap="round" />
          <rect x="16" y="21.5" width="32" height="13.5" rx="6.5" fill="url(#yb-visor-icon)" stroke="url(#yb-neon-icon)" strokeWidth="2.5" />
          <rect x="13" y="25.5" width="3.5" height="6" rx="1.75" fill="#7C3AED" />
          <rect x="47.5" y="25.5" width="3.5" height="6" rx="1.75" fill="#E879F9" />
          <path d="M26 39.2C28 41.8 36 41.8 38 39.2" stroke="url(#yb-neon-icon)" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M47 37L48.4 41.2L52.5 42.6L48.4 44L47 48.2L45.6 44L41.5 42.6L45.6 41.2L47 37Z" fill="#FDF4FF" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 176 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="yb-logo-title"
      className={className}
    >
      <title id="yb-logo-title">YourBot Logo</title>
      <defs>
        <linearGradient id="yb-neon-full" x1="8" y1="10" x2="56" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#A855F7" />
          <stop offset="1" stopColor="#F472B6" />
        </linearGradient>
        <linearGradient id="yb-visor-full" x1="16" y1="24" x2="48" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6366F1" />
          <stop offset="0.55" stopColor="#E879F9" />
          <stop offset="1" stopColor="#F472B6" />
        </linearGradient>
        <linearGradient id="yb-text-grad" x1="102" y1="10" x2="170" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#A78BFA" />
          <stop offset="1" stopColor="#E879F9" />
        </linearGradient>
      </defs>
      <g transform="translate(-2.4, -4.2) scale(0.70)">
        <path
          d="M19 13H45C50.5 13 54 16.5 54 22V37C54 42.5 50.5 46 45 46H43L46.5 54.5C46.9 55.4 45.9 56.2 45.1 55.6L34.5 46H19C13.5 46 10 42.5 10 37V22C10 16.5 13.5 13 19 13Z"
          stroke="url(#yb-neon-full)"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        <path d="M23 13L26 22M41 13L38 22" stroke="url(#yb-neon-full)" strokeWidth="3.6" strokeLinecap="round" />
        <rect x="16" y="21.5" width="32" height="13.5" rx="6.5" fill="url(#yb-visor-full)" stroke="url(#yb-neon-full)" strokeWidth="2.5" />
        <rect x="13" y="25.5" width="3.5" height="6" rx="1.75" fill="#7C3AED" />
        <rect x="47.5" y="25.5" width="3.5" height="6" rx="1.75" fill="#E879F9" />
        <path d="M26 39.2C28 41.8 36 41.8 38 39.2" stroke="url(#yb-neon-full)" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M47 37L48.4 41.2L52.5 42.6L48.4 44L47 48.2L45.6 44L41.5 42.6L45.6 41.2L47 37Z" fill="#FDF4FF" />
      </g>
      <text
        x="48"
        y="27"
        fontFamily="'Inter', -apple-system, 'Segoe UI', system-ui, sans-serif"
        fontSize="22"
        fontWeight="700"
        letterSpacing="-0.5"
      >
        <tspan fill="#F5F3FF">Your</tspan>
        <tspan fill="url(#yb-text-grad)">Bot</tspan>
      </text>
    </svg>
  );
}