import { Icon, type IconProps } from "./icon";

export function PadlockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path
        d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11"
        className="origin-[16.5px_11px] transition-[rotate] duration-500 ease-glide group-hover:rotate-24"
      />
      <path d="M4.5 11h15v10h-15z" />
      <path d="M12 15v2.5" />
    </Icon>
  );
}
