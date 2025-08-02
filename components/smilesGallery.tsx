import { getKeys } from "@/utils/helpers";

interface Smiles {
  [key: string]: string[];
}

export default function SmilesGallery({
  smiles,
  className = "",
}: {
  smiles: Smiles;
  className?: string;
}) {
  return (
    <div
      className={`${className} flex gap-1 overflow-x-auto flex-nowrap h-max`}
    >
      {getKeys(smiles).map((k, i) => (
        <div
          className="bg-neutral-200 dark:bg-neutral-800 p-2 rounded-md h-max"
          key={i}
        >
          <p className="font-semibold">{k}</p>
          <div className="flex gap-1 flex-nowrap w-max">
            {smiles[k].map((s, j) => (
              <div key={j}>
                <img
                  src={`/api/molecule/${encodeURIComponent(s)}`}
                  className="block dark:hidden rounded-md h-48 w-48"
                />
                <img
                  src={`/api/molecule/${encodeURIComponent(s)}?dark=true`}
                  className="dark:block hidden rounded-md h-48 w-48"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
