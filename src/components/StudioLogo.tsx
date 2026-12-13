import React from 'react';

interface StudioLogoProps {
  variant?: 'dark-bg' | 'light-bg';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animateDraw?: boolean;
  interactive?: boolean;
  bare?: boolean;
  className?: string;
}

export const StudioLogo: React.FC<StudioLogoProps> = ({
  variant = 'light-bg',
  size = 'md',
  animateDraw = false,
  interactive = false,
  bare = false,
  className = '',
}) => {
  const sizeClass = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7',
    lg: 'w-10 h-10',
    xl: 'w-16 h-16',
  }[size];

  const isDarkBg = variant === 'dark-bg';
  const boxFill = isDarkBg ? '#FFFFFF' : '#0B1F3A';
  const strokeColor = bare
    ? isDarkBg
      ? '#FFFFFF'
      : '#0B1F3A'
    : isDarkBg
    ? '#07152B'
    : '#FFFFFF';
  const crossbarColor = '#9CC3E8';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        interactive ? 'studio-logo-interactive' : ''
      } ${sizeClass} ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        {!bare && (
          <rect
            width="64"
            height="64"
            rx="14"
            fill={boxFill}
            className="transition-colors duration-300"
          />
        )}

        {/* Single-letter architectural 'A' legs */}
        <path
          d="M17.5 48.5L32 14.5L46.5 48.5"
          stroke={strokeColor}
          strokeWidth={bare ? '5.2' : '6.2'}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={animateDraw ? 'logo-a-stroke' : ''}
        />

        {/* Filled silhouette overlay that fades in after stroke draw */}
        {animateDraw && (
          <path
            d="M14.8 49.5L29.4 13.5H34.6L49.2 49.5H42.1L32 23.6L21.9 49.5H14.8Z"
            fill={strokeColor}
            className="logo-a-fill"
          />
        )}

        {/* Single crossbar accent */}
        <line
          x1="23.5"
          y1="38.5"
          x2="40.5"
          y2="38.5"
          stroke={crossbarColor}
          strokeWidth={bare ? '4.4' : '4.8'}
          strokeLinecap="round"
          className={`studio-logo-crossbar transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            animateDraw ? 'logo-a-crossbar-draw' : ''
          }`}
        />
      </svg>
    </span>
  );
};
