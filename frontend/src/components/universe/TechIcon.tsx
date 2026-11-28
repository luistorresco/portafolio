import { resolveIcon } from '../../lib/universe/TechnologyData.js';

interface TechIconProps {
  icon: string;
  color: string;
  size?: number;
  className?: string;
}

export default function TechIcon({ icon, color, size = 40, className }: TechIconProps) {
  const resolved = resolveIcon(icon, color);
  const body = resolved.body.replaceAll('{{color}}', resolved.hex);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${resolved.viewBox}" width="${size}" height="${size}" role="presentation" focusable="false">${body}</svg>`;

  return (
    <span
      className={className}
      aria-hidden="true"
      // SVG markup is generated locally from a controlled icon registry.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}