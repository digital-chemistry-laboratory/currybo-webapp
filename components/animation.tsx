"use client";

import React, { useState, useEffect, createRef } from "react";

import { CSSTransition, TransitionGroup } from "react-transition-group";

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
  const [thiol, setThiol] = useState<number>(start.thiols);
  const [imine, setImine] = useState<number>(start.imines);
  const [catalyst, setCatalyst] = useState<number>(start.catalysts);

  const nodeRefThiol = createRef<HTMLImageElement>();
  const nodeRefImine = createRef<HTMLImageElement>();
  const nodeRefCatalyst = createRef<HTMLImageElement>();
  const nodeRefDDG = createRef<HTMLParagraphElement>();

  const singleTypes = ["catalyst", "imine", "thiol"];
  const dataKey = singleTypes
    .map((t) => String(eval(t)).padStart(2, "0"))
    .join("_");

  const titlecase = (str: string) => `${str[0].toUpperCase()}${str.slice(1)}`;

  const cycle = (current: StartType) => {
    singleTypes.forEach((t) => {
      const len = images[t + "s"].length;
      eval(`set${titlecase(t)}`)((current[t] + 1) % len);
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      cycle({
        thiol,
        imine,
        catalyst,
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [thiol, imine, catalyst]);

  return (
    <div className="flex gap-16 items-center p-4 bg-amber-50/30 dark:bg-amber-900/30 rounded-lg text-black h-128 w-full backdrop-blur-md border border-neutral-300 text-black dark:text-white max-w-[1200px] mx-auto">
      <TransitionGroup className="flex-1 w-full relative h-full">
        <CSSTransition
          key={thiol} // This key ensures a new transition is triggered each time `thiol` changes
          timeout={200} // Duration of the transition (in ms)
          classNames="image" // Prefix for your CSS classes
          unmountOnExit
          nodeRef={nodeRefThiol}
        >
          <div className="absolute w-full h-full left-0 top-0 flex flex-col items-center text-lg">
            <p className="flex-none invisible">Thiol</p>
            <img
              className="flex-1 invert-none dark:invert"
              src={images.thiols[thiol]}
              ref={nodeRefThiol}
            />
            <p className="flex-none">Thiol</p>
          </div>
        </CSSTransition>
      </TransitionGroup>
      <p className="text-3xl flex-none">+</p>
      <TransitionGroup className="flex-1 w-full relative h-full">
        <CSSTransition
          key={imine} // This key ensures a new transition is triggered each time `thiol` changes
          timeout={200} // Duration of the transition (in ms)
          classNames="image" // Prefix for your CSS classes
          unmountOnExit
          nodeRef={nodeRefImine}
        >
          <div className="absolute w-full h-full left-0 top-0 flex flex-col items-center text-lg">
            <p className="flex-none invisible">Imine</p>
            <img
              className="flex-1 invert-none dark:invert"
              src={images.imines[imine]}
              ref={nodeRefImine}
            />
            <p className="flex-none">Imine</p>
          </div>
        </CSSTransition>
      </TransitionGroup>
      <div className="flex flex-col gap-4 flex-1 justify-between h-full items-center text-lg">
        <p className="flex-none invisible">Catalyst</p>
        <div className="flex flex-col gap-4">
          <TransitionGroup className="flex-1 relative">
            <CSSTransition
              key={catalyst}
              timeout={200}
              classNames="image"
              unmountOnExit
              nodeRef={nodeRefCatalyst}
            >
              <div className="absolute bottom-0 left-0 w-full">
                <img
                  src={images.catalysts[catalyst]}
                  ref={nodeRefCatalyst}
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
        <p className="flex-none">Catalyst</p>
      </div>
      <TransitionGroup className="flex-1 w-full relative h-full">
        <CSSTransition
          key={thiol} // This key ensures a new transition is triggered each time `thiol` changes
          timeout={200} // Duration of the transition (in ms)
          classNames="image" // Prefix for your CSS classes
          unmountOnExit
          nodeRef={nodeRefDDG}
        >
          <div className="absolute w-full h-full left-0 top-0 flex-col flex flex-col justify-between items-end text-lg">
            <p className="invisible">Enantioselectivity</p>
            <p className="text-2xl" ref={nodeRefDDG}>
              {Math.round(data[dataKey] * 1000) / 1000} kcal mol<sup>-1</sup>
            </p>
            <p className="text-center w-full">Enantioselectivity</p>
          </div>
        </CSSTransition>
      </TransitionGroup>
    </div>
  );
}
