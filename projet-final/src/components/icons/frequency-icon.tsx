import { Icon, type IconProps } from "./icon";

const BARS = [
  { x: 4, height: 7, hover: "group-hover:scale-y-150" },
  { x: 9.3, height: 14, hover: "group-hover:scale-y-50" },
  { x: 14.6, height: 5, hover: "group-hover:scale-y-200" },
  { x: 20, height: 10, hover: "group-hover:scale-y-75" },
];

export function FrequencyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2 21h20" />
      {BARS.map(({ x, height, hover }) => (
        <path
          key={x}
          d={`M${x} 18v-${height}`}
          strokeWidth="2.5"
          className={`origin-[50%_18px] transition-[scale] duration-500 ease-glide ${hover}`}
        />
      ))}
    </Icon>
  );
}
