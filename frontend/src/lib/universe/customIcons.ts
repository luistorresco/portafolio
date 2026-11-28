/**
 * Custom SVG artwork for technologies that have no single official logo,
 * or whose official mark is not redistributable as a simple-icons path.
 *
 * Each entry is the inner markup of a 24x24 viewBox SVG.
 * The `{{color}}` token is replaced with the technology brand color at raster time.
 */

export interface CustomIcon {
  viewBox: string;
  body: string;
}

export const CUSTOM_ICONS: Record<string, CustomIcon> = {
  'react-native': {
    viewBox: '0 0 24 24',
    body: `
      <g fill="none" stroke="{{color}}" stroke-width="1.1" opacity="0.9">
        <ellipse cx="12" cy="12" rx="10" ry="4.2" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
      </g>
      <circle cx="12" cy="12" r="1.9" fill="{{color}}" />
      <rect x="7.2" y="1.4" width="9.6" height="15.2" rx="2.2" fill="none" stroke="{{color}}" stroke-width="1.4" />
      <path d="M10 14.4h4" stroke="{{color}}" stroke-width="1.2" stroke-linecap="round" />
    `,
  },
  'docker-compose': {
    viewBox: '0 0 24 24',
    body: `
      <g fill="{{color}}">
        <rect x="2" y="10" width="4.2" height="3.4" rx="0.5" />
        <rect x="6.8" y="10" width="4.2" height="3.4" rx="0.5" />
        <rect x="10.8" y="10" width="4.2" height="3.4" rx="0.5" />
        <rect x="6.8" y="6.1" width="4.2" height="3.4" rx="0.5" />
        <rect x="10.8" y="6.1" width="4.2" height="3.4" rx="0.5" />
        <rect x="10.8" y="2.2" width="4.2" height="3.4" rx="0.5" />
        <path d="M2.2 14.4h13.4c1.9 0 3.4-1 4.2-2.6.4-.8.3-1.7-.2-2.2-.5.9-1.4 1.3-2.6 1.2 1.5-1.9 1.2-3.6.2-4.6-.9-.9-2.3-1.1-3.6-.6-.1-1.6-.9-2.9-2.3-3.6-1.1.9-1.7 2.1-1.8 3.5-1.4-.3-2.8.2-3.6 1.4-1.1 1.6-.9 3.9.4 5.4-1.3.9-2.6 1.4-4.1 1.5z" />
      </g>
    `,
  },
  'docker-swarm': {
    viewBox: '0 0 24 24',
    body: `
      <g fill="none" stroke="{{color}}" stroke-width="1.3">
        <circle cx="12" cy="5" r="2.4" />
        <circle cx="5" cy="15" r="2.4" />
        <circle cx="19" cy="15" r="2.4" />
        <circle cx="12" cy="19.5" r="2.4" />
        <path d="M12 7.4v9.7M7.2 13.9 10.6 18M16.8 13.9 13.4 18M7.4 14.2 10.4 6.6M16.6 14.2 13.6 6.6" />
      </g>
      <circle cx="12" cy="5" r="2.4" fill="{{color}}" />
      <circle cx="5" cy="15" r="2.4" fill="{{color}}" />
      <circle cx="19" cy="15" r="2.4" fill="{{color}}" />
      <circle cx="12" cy="19.5" r="2.4" fill="{{color}}" />
    `,
  },
  'kotlin-multiplatform': {
    viewBox: '0 0 24 24',
    body: `
      <path d="M2 2h8.2L2 10.2z" fill="{{color}}" />
      <path d="M10.6 2H22L10.6 13.4z" fill="{{color}}" opacity="0.85" />
      <path d="M2 10.8 12.2 21H2z" fill="{{color}}" opacity="0.7" />
      <rect x="14" y="14" width="8" height="8" rx="1.6" fill="none" stroke="{{color}}" stroke-width="1.6" />
      <path d="M16.4 18h3.2M18 16.4v3.2" stroke="{{color}}" stroke-width="1.4" stroke-linecap="round" />
    `,
  },
  dockploy: {
    viewBox: '0 0 24 24',
    body: `
      <path d="M12 2.2 21 7v10L12 21.8 3 17V7z" fill="none" stroke="{{color}}" stroke-width="1.5" />
      <path d="M12 2.2 21 7l-9 4.8L3 7z" fill="{{color}}" opacity="0.9" />
      <path d="M12 11.8v10" stroke="{{color}}" stroke-width="1.5" />
      <circle cx="12" cy="11.8" r="1.8" fill="{{color}}" />
    `,
  },
  hermes: {
    viewBox: '0 0 24 24',
    body: `
      <path d="M12 2.4c4.9 0 8.6 3.7 8.6 8.4 0 4.8-3.7 8.4-8.6 8.4S3.4 15.6 3.4 10.8c0-4.7 3.7-8.4 8.6-8.4z" fill="none" stroke="{{color}}" stroke-width="1.6" />
      <path d="M8 15.6c0-4.3 1.8-8.4 4-8.4s4 4.1 4 8.4" fill="none" stroke="{{color}}" stroke-width="1.6" stroke-linecap="round" />
      <path d="M5.4 21.6h13.2" stroke="{{color}}" stroke-width="1.6" stroke-linecap="round" />
    `,
  },
  'hermes-agent': {
    viewBox: '0 0 24 24',
    body: `
      <rect x="3" y="6.4" width="18" height="12.6" rx="3.4" fill="none" stroke="{{color}}" stroke-width="1.6" />
      <circle cx="9" cy="12.4" r="1.7" fill="{{color}}" />
      <circle cx="15" cy="12.4" r="1.7" fill="{{color}}" />
      <path d="M12 3v3.2M8.8 19v2.4M15.2 19v2.4" stroke="{{color}}" stroke-width="1.6" stroke-linecap="round" />
    `,
  },
  crm: {
    viewBox: '0 0 24 24',
    body: `
      <circle cx="9" cy="8" r="3.4" fill="none" stroke="{{color}}" stroke-width="1.6" />
      <path d="M2.8 20c0-3.4 2.8-5.8 6.2-5.8s6.2 2.4 6.2 5.8" fill="none" stroke="{{color}}" stroke-width="1.6" stroke-linecap="round" />
      <path d="M16.4 5.2a3 3 0 0 1 0 5.6M17.6 14.8c2.2.5 3.8 2.4 3.8 5.2" fill="none" stroke="{{color}}" stroke-width="1.6" stroke-linecap="round" />
    `,
  },
  erp: {
    viewBox: '0 0 24 24',
    body: `
      <rect x="3" y="3.4" width="18" height="17.2" rx="2.4" fill="none" stroke="{{color}}" stroke-width="1.6" />
      <path d="M3 9h18M9 9v11.6" stroke="{{color}}" stroke-width="1.5" />
      <rect x="12" y="12" width="6" height="3" rx="0.8" fill="{{color}}" opacity="0.85" />
      <rect x="12" y="17" width="6" height="2.2" rx="0.8" fill="{{color}}" opacity="0.5" />
    `,
  },
  aws: {
    viewBox: '0 0 24 24',
    body: `
      <path d="M4 9.2c2.5-.7 5.6-.7 8 0" fill="none" stroke="{{color}}" stroke-width="1.8" stroke-linecap="round" />
      <path d="M2.4 15.4c3.6 3.2 9.2 4.6 14 3.2 1.8-.5 3.3-1.3 4.4-2.3" fill="none" stroke="{{color}}" stroke-width="1.9" stroke-linecap="round" />
      <path d="M18.6 14.6l2.6 1.4-1.2 2.6" fill="none" stroke="{{color}}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M7.2 11.6v3.2M10.8 10.4v4.4M14.4 11.2v3.6" stroke="{{color}}" stroke-width="1.7" stroke-linecap="round" />
    `,
  },
  azure: {
    viewBox: '0 0 24 24',
    body: `
      <path d="M9.2 3.4h6.4l-6 17.2H3.4z" fill="{{color}}" />
      <path d="M15.6 3.4 21 20.6H9.6l2.6-4h5L12 6.2z" fill="{{color}}" opacity="0.72" />
    `,
  },
  'sql-server': {
    viewBox: '0 0 24 24',
    body: `
      <g fill="none" stroke="{{color}}" stroke-width="1.6" stroke-linejoin="round">
        <ellipse cx="12" cy="5.6" rx="7.4" ry="2.9" fill="{{color}}" opacity="0.28" />
        <path d="M4.6 5.6v6.2c0 1.6 3.3 2.9 7.4 2.9s7.4-1.3 7.4-2.9V5.6" />
        <path d="M4.6 11.8v6.2c0 1.6 3.3 2.9 7.4 2.9s7.4-1.3 7.4-2.9v-6.2" />
      </g>
      <circle cx="12" cy="5.6" r="1.4" fill="{{color}}" />
    `,
  },
};

export const FALLBACK_ICON: CustomIcon = {
  viewBox: '0 0 24 24',
  body: `
    <circle cx="12" cy="12" r="9" fill="none" stroke="{{color}}" stroke-width="1.6" />
    <path d="M12 7.6v5.2l3.4 2" fill="none" stroke="{{color}}" stroke-width="1.6" stroke-linecap="round" />
  `,
};