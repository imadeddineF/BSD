import { Icon, type IconProps } from "./icon";

export function ShiftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2 5h14v6H2zM6.7 5v2.5M11.3 5v2.5" />
      <path
        d="M8 13h14v6H8zM12.7 19v-2.5M17.3 19v-2.5"
        className="transition-[translate] duration-500 ease-glide group-hover:-translate-x-1.5"
      />
    </Icon>
  );
}
