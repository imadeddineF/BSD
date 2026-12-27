import { useId } from "react";
import { Icon, type IconProps } from "./icon";

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

export function ThemeIcon(props: IconProps) {
  const maskId = useId();

  return (
    <Icon {...props}>
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" stroke="none" />
        <circle
          cx="17"
          cy="7"
          r="7"
          fill="black"
          stroke="none"
          className="translate-x-3 -translate-y-3 transition-[translate] duration-500 ease-glide dark:translate-0"
        />
      </mask>
      <circle
        cx="12"
        cy="12"
        r="8"
        fill="currentColor"
        stroke="none"
        mask={`url(#${maskId})`}
        className="origin-center scale-50 transition-[scale] duration-500 ease-glide dark:scale-100"
      />
      <g className="origin-center transition duration-500 ease-glide dark:scale-50 dark:rotate-90 dark:opacity-0">
        {RAYS.map((angle) => (
          <path key={angle} d="M12 2.5v2" transform={`rotate(${angle} 12 12)`} />
        ))}
      </g>
    </Icon>
  );
}
