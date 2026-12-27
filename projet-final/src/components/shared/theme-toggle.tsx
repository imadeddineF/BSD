import { useTheme } from "../../providers/theme-context";
import { ThemeIcon } from "../icons/theme-icon";
import { Button } from "../ui/button";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Passer en thème clair" : "Passer en thème sombre";

  return (
    <Button size="icon" onClick={toggleTheme} aria-label={label} title={label}>
      <ThemeIcon />
    </Button>
  );
}
