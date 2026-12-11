import React from 'react';

type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
};

export const Check: React.FC<IconProps> = ({
  size = 48,
  color = '#fff',
  strokeWidth = 4,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={style}>
    <path
      d="M10 25.5L19.5 35L38 14"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Cross: React.FC<IconProps> = ({
  size = 48,
  color = '#fff',
  strokeWidth = 4,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={style}>
    <path
      d="M13 13L35 35M35 13L13 35"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

export const Clock: React.FC<IconProps> = ({
  size = 44,
  color = '#fff',
  strokeWidth = 3.6,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={style}>
    <circle cx="24" cy="25" r="15" stroke={color} strokeWidth={strokeWidth} />
    <path
      d="M24 16V25.5L31 30"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path d="M19 7H29" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

export const ArrowRight: React.FC<IconProps> = ({
  size = 44,
  color = '#fff',
  strokeWidth = 4,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={style}>
    <path
      d="M8 24H38M38 24L26 12M38 24L26 36"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Bolt: React.FC<IconProps> = ({size = 44, color = '#fff', style}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={style}>
    <path d="M27 4L10 27H22L20 44L38 20H25L27 4Z" fill={color} />
  </svg>
);
