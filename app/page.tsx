import Image from "next/image";

export default function Home() {
  return (
    <div className="bg-black w-full h-full min-h-screen">
      <div className="max-w-[1200px] w-full mx-auto text-white flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="font-black text-7xl">
            Something{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-amber-600">
              exciting
            </span>{" "}
            is happening here
          </h1>
          <p className="font-semibold text-gray-400 text-xl">
            But it's not quite ready yet. Give us a few more months.
          </p>
        </div>
      </div>
    </div>
  );
}
