'use client';

import React from 'react';

// Unified styling props: strokeWidth="1.2" and default viewBox="0 0 24 24"
const baseProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  style: { width: '1.25rem', height: '1.25rem', display: 'inline-block', verticalAlign: 'middle' }
};

export const boldIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 6,5 H 9" />
    <path d="M 6,19 H 11" />
    <path d="M 7.5,5 V 19" />
    <path d="M 7.5,5 H 12 C 14.5,5 15.5,7.5 13.5,9.5 C 12.5,10.5 11,10.5 7.5,10.5" />
    <path d="M 7.5,10.5 H 13 C 16,10.5 17,13.5 14,16.5 C 13,17.5 11.5,19 7.5,19" />
  </svg>
);

export const italicIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 10.5,5 H 16.5" />
    <path d="M 7.5,19 H 13.5" />
    <path d="M 13.5,5 L 10.5,19" />
  </svg>
);

export const linkIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 9,15 C 6,12 6,8 9,5 C 12,2 15,3 17,6" />
    <path d="M 15,9 C 18,12 18,16 15,19 C 12,22 9,21 7,18" />
    <path d="M 8,16 L 16,8" />
  </svg>
);

export const h1Icon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 4,6 H 8" />
    <path d="M 4,18 H 8" />
    <path d="M 6,6 V 18" />
    <path d="M 6,12 H 14" />
    <path d="M 12,6 H 16" />
    <path d="M 12,18 H 16" />
    <path d="M 14,6 V 18" />
    <path d="M 18.5,13 L 20,11 V 17.5" />
    <path d="M 18.5,17.5 H 21.5" />
  </svg>
);

export const h2Icon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 4,6 H 8" />
    <path d="M 4,18 H 8" />
    <path d="M 6,6 V 18" />
    <path d="M 6,12 H 14" />
    <path d="M 12,6 H 16" />
    <path d="M 12,18 H 16" />
    <path d="M 14,6 V 18" />
    <path d="M 18,12 C 18.5,10.5 21.5,10.5 21.5,12.5 C 21.5,14 18,16.5 18,17.5 H 22" />
  </svg>
);

export const blockquoteIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 6,14 C 6,10 8,8 10,6 M 7,14 C 7,12 8,11 10,11" />
    <path d="M 14,14 C 14,10 16,8 18,6 M 15,14 C 15,12 16,11 18,11" />
    <path d="M 3,4 H 5 M 3,20 H 5 M 4,4 V 20" />
  </svg>
);

export const rtlIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 9,12 H 20" />
    <path d="M 13,8 L 9,12 L 13,16" />
    <path d="M 17,8 V 16" />
    <path d="M 19,6 V 18" />
    <path d="M 4,4 H 6 M 4,20 H 6 M 5,4 V 20" />
  </svg>
);

export const stickerAddIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 5,12 H 19" />
    <path d="M 5,10 V 14" />
    <path d="M 19,10 V 14" />
    <path d="M 12,5 V 19" />
    <path d="M 10,5 H 14" />
    <path d="M 10,19 H 14" />
  </svg>
);

export const stickerDuplicateIcon = (props) => (
  <svg {...baseProps} {...props}>
    <rect x="4" y="8" width="10" height="10" rx="1.5" />
    <path d="M 4,11 H 14" />
    <rect x="10" y="4" width="10" height="10" rx="1.5" />
    <path d="M 10,7 H 20" />
  </svg>
);

export const stickerDeleteIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 6,6 L 18,18" />
    <path d="M 5,6 L 7,5" />
    <path d="M 17,19 L 19,18" />
    <path d="M 18,6 L 6,18" />
    <path d="M 17,5 L 19,6" />
    <path d="M 5,18 L 7,19" />
  </svg>
);

export const stickerFrontIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 12,6 V 19" />
    <path d="M 8,10 L 12,6 L 16,10" />
    <path d="M 7,19 H 17" />
    <path d="M 9,16 H 15" />
  </svg>
);

export const stickerBackIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 12,18 V 5" />
    <path d="M 8,14 L 12,18 L 16,14" />
    <path d="M 7,5 H 17" />
    <path d="M 9,8 H 15" />
  </svg>
);

export const coverImageIcon = (props) => (
  <svg {...baseProps} {...props}>
    <rect x="4" y="5" width="16" height="14" rx="2" />
    <circle cx="8.5" cy="9.5" r="1.5" />
    <path d="M 4,15 L 9,10 L 15,16 M 13,14 L 16,11 L 20,15" />
    <path d="M 3,5 H 5 V 7" />
    <path d="M 19,5 H 21 V 7" />
  </svg>
);

export const fontIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 12,5 L 6,19" />
    <path d="M 12,5 L 18,19" />
    <path d="M 8.5,14 H 15.5" />
    <path d="M 4,19 H 8 M 16,19 H 20" />
    <path d="M 10.5,5 H 13.5" />
  </svg>
);

export const backgroundIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 12,3 C 7,3 3,7 3,12 C 3,17 7,21 12,21 C 14.5,21 16,19.5 17,18.5 C 18,17.5 19.5,18 21,16.5 C 22,15.5 21,11 21,9 C 21,5.5 17,3 12,3 Z" />
    <circle cx="8" cy="8" r="1" fill="currentColor" />
    <circle cx="8" cy="12" r="1" fill="currentColor" />
    <circle cx="12" cy="7" r="1" fill="currentColor" />
    <circle cx="16" cy="14" r="1.5" />
  </svg>
);

export const metadataIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 4,6 C 4,5 5,4 6,4 H 13.5 L 20,10.5 C 20.8,11.3 20.8,12.7 20,13.5 L 13.5,20 C 12.7,20.8 11.3,20.8 10.5,20 L 4,13.5 V 6 Z" />
    <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
    <path d="M 3,6 H 5 M 4,5 V 7" />
  </svg>
);

export const themeSongIcon = (props) => (
  <svg {...baseProps} {...props}>
    <ellipse cx="7.5" cy="16.5" rx="3.5" ry="2.5" transform="rotate(-15 7.5 16.5)" fill="currentColor" />
    <ellipse cx="17.5" cy="14.5" rx="3.5" ry="2.5" transform="rotate(-15 17.5 14.5)" fill="currentColor" />
    <path d="M 11,16.5 V 5.5" />
    <path d="M 21,14.5 V 3.5" />
    <path d="M 11,5.5 L 21,3.5 V 6.5 L 11,8.5 V 5.5 Z" fill="currentColor" opacity="0.15" />
    <path d="M 11,5.5 L 21,3.5 M 11,8.5 L 21,6.5" />
  </svg>
);

export const shareIcon = (props) => (
  <svg {...baseProps} {...props}>
    <path d="M 5,14 H 15" />
    <path d="M 5,11 V 14" />
    <path d="M 15,11 V 14" />
    <path d="M 4,11 H 6" />
    <path d="M 14,11 H 16" />
    <path d="M 9,14 C 9,9 12,6 17,6" />
    <path d="M 13,3 L 18,6 L 14,10" />
  </svg>
);

