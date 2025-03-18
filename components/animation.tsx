"use client";

import React, { useState, useEffect, createRef } from "react";

import { CSSTransition, TransitionGroup } from "react-transition-group";

import { useI18n } from "@/locales/client";

interface ImagesType {
  [key: string]: string[];
}

interface DataType {
  [key: string]: number;
}

interface StartType {
  [key: string]: number;
}

export default function Animation({
  images,
  data,
  start,
}: {
  images: ImagesType;
  data: DataType;
  start: StartType;
}) {
  const [substrate, setSubstrate] = useState<number>(start.substrate);
  const [base, setBase] = useState<number>(start.base);
  const [fluoride, setFluoride] = useState<number>(start.fluoride);

  const nodeRefSubstrate = createRef<HTMLImageElement>();
  const nodeRefBase = createRef<HTMLImageElement>();
  const nodeRefFluoride = createRef<HTMLImageElement>();
  const nodeRefDDG = createRef<HTMLParagraphElement>();

  const singleTypes = ["substrate", "base", "fluoride"];
  const dataKey = singleTypes
    .map((t) => String(eval(t)).padStart(2, "0"))
    .join("_");

  const t = useI18n();

  const titlecase = (str: string) => `${str[0].toUpperCase()}${str.slice(1)}`;

  const cycle = (current: StartType) => {
    singleTypes.forEach((t) => {
      const len = images[t].length;
      eval(`set${titlecase(t)}`)((current[t] + 1) % len);
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      cycle({
        substrate,
        base,
        fluoride,
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [substrate, base, fluoride]);

  return (
    <div className="flex gap-4 lg:gap-16 items-center p-4 bg-amber-50/30 dark:bg-amber-900/30 rounded-lg text-black h-64 lg:h-128 w-full backdrop-blur-md border border-neutral-300 text-black dark:text-white max-w-[1200px] mx-auto">
      <TransitionGroup className="flex-1 w-full relative h-full">
        <CSSTransition
          key={substrate} // This key ensures a new transition is triggered each time `substrate` changes
          timeout={200} // Duration of the transition (in ms)
          classNames="image" // Prefix for your CSS classes
          unmountOnExit
          nodeRef={nodeRefSubstrate}
        >
          <div className="absolute w-full h-full left-0 top-0 flex flex-col items-center text-lg">
            <p className="flex-none invisible">{t("substrate")}</p>
            <img
              className="flex-1 invert-none dark:invert"
              src={images.substrate[substrate]}
              ref={nodeRefSubstrate}
            />
            <p className="flex-none">{t("substrate")}</p>
          </div>
        </CSSTransition>
      </TransitionGroup>
      <p className="text-3xl flex-none">+</p>
      <TransitionGroup className="flex-1 w-full relative h-full">
        <CSSTransition
          key={base} // This key ensures a new transition is triggered each time `substrate` changes
          timeout={200} // Duration of the transition (in ms)
          classNames="image" // Prefix for your CSS classes
          unmountOnExit
          nodeRef={nodeRefBase}
        >
          <div className="absolute w-full h-full left-0 top-0 flex flex-col items-center text-lg">
            <p className="flex-none invisible">{t("base")}</p>
            <img
              className="flex-1 invert-none dark:invert"
              src={images.base[base]}
              ref={nodeRefBase}
            />
            <p className="flex-none">{t("base")}</p>
          </div>
        </CSSTransition>
      </TransitionGroup>
      <div className="flex flex-col gap-4 flex-1 justify-between h-full items-center text-lg">
        <p className="flex-none invisible">{t("fluoride")}</p>
        <div className="flex flex-col gap-4">
          <TransitionGroup className="flex-1 relative">
            <CSSTransition
              key={fluoride}
              timeout={200}
              classNames="image"
              unmountOnExit
              nodeRef={nodeRefFluoride}
            >
              <div className="absolute bottom-0 left-0 w-full">
                <img
                  src={images.fluoride[fluoride]}
                  ref={nodeRefFluoride}
                  className="invert-none dark:invert"
                />
              </div>
            </CSSTransition>
          </TransitionGroup>
          <img
            src="/hero/arrow.svg"
            className="w-full flex-none invert-none dark:invert"
          />
          <div className="w-full flex-1" />
        </div>
        <p className="flex-none">{t("fluoride")}</p>
      </div>
      <TransitionGroup className="flex-1 w-full relative h-full">
        <CSSTransition
          key={substrate} // This key ensures a new transition is triggered each time `substrate` changes
          timeout={200} // Duration of the transition (in ms)
          classNames="image" // Prefix for your CSS classes
          unmountOnExit
          nodeRef={nodeRefDDG}
        >
          <div className="absolute w-full h-full left-0 top-0 flex-col flex flex-col justify-between items-center text-lg">
            <p className="invisible">{t("yield")}</p>
            <p className="text-2xl" ref={nodeRefDDG}>
              {Math.round(data[dataKey] * 100)} %
            </p>
            <p className="text-center w-full">{t("yield")}</p>
          </div>
        </CSSTransition>
      </TransitionGroup>
    </div>
  );
}
