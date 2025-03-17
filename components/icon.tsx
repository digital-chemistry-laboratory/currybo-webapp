import "@material-symbols/font-400";

export default function Icon({
  name,
  size,
  color,
  className,
}: {
  name: string;
  size?: number | string;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={`${className ?? ""} text-[14pt] material-symbols-outlined`}
      style={{ fontSize: size }}
      aria-hidden
    >
      {name}
    </span>
  );
}
