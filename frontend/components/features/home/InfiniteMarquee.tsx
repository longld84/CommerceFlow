"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const MARQUEE_ITEMS = [
  "NORDIC LIVING",
  "GỐM THỦ CÔNG",
  "ÁNH SÁNG ẤM ÁP",
  "CHẤT LIỆU TỰ NHIÊN",
  "WARM MINIMALISM",
  "SUNSET STUDIO",
];

export function InfiniteMarquee() {
  const shouldReduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  if (shouldReduceMotion) {
    return (
      <div className="relative w-full border-y border-[#E6DFD5] bg-[#F2ECE4] py-4 select-none">
        <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4">
          {MARQUEE_ITEMS.map((text) => (
            <div key={text} className="flex items-center gap-4">
              <span className="font-serif text-sm sm:text-base font-medium tracking-[0.18em] text-[#1E1C1A]">
                {text}
              </span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#C86D51]"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      tabIndex={0}
      aria-label="Dải giới thiệu phong cách Sunset Studio — rê chuột hoặc focus để tạm dừng"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative w-full overflow-hidden border-y border-[#E6DFD5] bg-[#F2ECE4] py-4 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-inset"
    >
      <motion.div
        className="flex w-max items-center"
        animate={paused ? undefined : { x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 28,
        }}
      >
        {repeated.map((text, idx) => (
          <div key={`${text}-${idx}`} className="flex items-center">
            <span className="px-6 font-serif text-base sm:text-lg font-medium tracking-[0.18em] text-[#1E1C1A]">
              {text}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#C86D51]"
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
