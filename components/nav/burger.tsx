"use client";

export default function Burger({
  opened,
  onClick,
}: {
  opened: boolean;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick}>
      <div className="relative rotate-0 duration-500 cursor-pointer w-4 h-4">
        <span
          className={`block absolute h-[1px] bg-black left-0 duration-250 w-full ${opened ? "rotate-135 top-[8px]" : "rotate-0 top-[3px]"}`}
        />
        <span
          className={`block absolute h-[1px] bg-black rotate-0 duration-250 w-full top-[8px] ${opened ? "-left-[60px] opacity-0" : "left-0"}`}
        />
        <span
          className={`block absolute h-[1px] bg-black left-0 duration-250 w-full ${opened ? "-rotate-135 top-[8px]" : "rotate-0 top-[13px]"}`}
        />
      </div>
    </button>
  );
}
