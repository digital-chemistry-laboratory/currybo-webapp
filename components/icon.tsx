import "@material-symbols/font-400";

export default function Icon({
  name,
  size,
  color,
  className,
}: {
  name: string;
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={`material-symbols-outlined ${className || ""}`}
      aria-hidden
    >
      {name}
    </span>
  );
}
