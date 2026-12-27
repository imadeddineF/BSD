import { Icon, type IconProps } from "./icon";

const RIDGES = [
  "M4 15.5V11a8 8 0 0 1 16 0v3.5",
  "M7 19v-8a5 5 0 0 1 10 0v7",
  "M10 21V11a2 2 0 0 1 4 0v10",
];

export function FingerprintIcon(props: IconProps) {
  return (
    <Icon {...props}>
      {RIDGES.map((ridge) => (
        <path
          key={ridge}
          d={ridge}
          pathLength="1"
          strokeDasharray="1"
          className="group-hover:animate-draw"
        />
      ))}
    </Icon>
  );
}
