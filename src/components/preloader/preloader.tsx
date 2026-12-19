"use client";
import styles from "./preloader.module.css";
import { CSSProperties, useEffect, useRef } from "react";
import { motion, Variants } from "framer-motion";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useWindowSize } from "@/hooks/useWindowSize";

gsap.registerPlugin(SplitText);

// Widths of the name's edge fades, shared by the CSS (--fade-left / --fade-right)
// and the timeline, which slides the words past them. The left fade is also the
// gap after ©; both match the Copyright component.
const FADE_LEFT_PX = 12;
const FADE_RIGHT_CH = 1;

const slideUp: Variants = {
  initial: {
    top: 0,
  },
  exit: {
    top: "-100vh",
    transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: 0.2 },
  },
};

export const Preloader = () => {
  const dimension = useWindowSize();
  const isMeasured = dimension.width > 0;

  const copyrightRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const codeByNicoRef = useRef<HTMLSpanElement>(null);
  const codeByRef = useRef<HTMLSpanElement>(null);
  const nicoRef = useRef<HTMLSpanElement>(null);
  const buissonRef = useRef<HTMLSpanElement>(null);

  // The copyright span only mounts once dimension is measured, so the timeline
  // has to wait for that render instead of running on mount.
  useEffect(() => {
    if (
      !copyrightRef.current ||
      !nameRef.current ||
      !codeByNicoRef.current ||
      !codeByRef.current ||
      !nicoRef.current ||
      !buissonRef.current
    )
      return;

    const split = SplitText.create(codeByNicoRef.current, {
      type: "chars",
      reduceWhiteSpace: false,
    });
    // The span is hidden in CSS so the text can't flash before the split runs.
    // Hand the opacity over to the individual chars now that they exist.
    gsap.set(codeByNicoRef.current, { opacity: 1 });
    gsap.set(split.chars, { opacity: 0 });
    // Start the © at the right end of the logo so it travels the full text width
    // at any font size. offsetWidth ignores transforms, so this is the layout width.
    const logo = copyrightRef.current.parentElement!;
    gsap.set(copyrightRef.current, {
      x: logo.offsetWidth - copyrightRef.current.offsetWidth,
    });
    //  Resetting to "" restores whatever the stylesheet says rather than forcing `default` over it.
    const timeline = gsap.timeline({
      onStart: () => {
        document.body.style.cursor = "wait";
      },
      onComplete: () => {
        document.body.style.cursor = "";
      },
    });
    timeline.to(
      copyrightRef.current,
      { opacity: 1, duration: 0.3, ease: "power1.out" },
      0,
    );
    timeline.to(
      copyrightRef.current,
      { x: 0, rotate: -720, duration: 1, ease: "power1.out" },
      ">0.2",
    );
    timeline.to(
      split.chars,
      {
        opacity: 1,
        duration: 0.7,
        stagger: { each: 0.04, from: "end" },
        ease: "power1.out",
      },
      "<25%",
    );
    timeline.to(
      codeByRef.current,
      // clear the left fade too, so no sliver of "y" is left showing in it
      { xPercent: -100, x: -FADE_LEFT_PX, duration: 0.6, ease: "power1.out" },
      ">0.35",
    );
    timeline.to(
      nicoRef.current,
      { x: "-6.7ch", duration: 0.6, ease: "power1.out" },
      "<",
    );
    timeline.to(
      buissonRef.current,
      { x: `${-9.75 - FADE_RIGHT_CH}ch`, duration: 0.6, ease: "power1.out" },
      "<",
    );
    // The mask is only as wide as "Code by Nico", so "Buisson" would land 2ch
    // past its right edge. Grow the mask in step with the slide: the text's
    // trailing edge stays outside the clip the whole way in, then arrives flush.
    // The padding already holds the fade, so it grows from there.
    timeline.to(
      nameRef.current,
      {
        paddingRight: `${2 + FADE_RIGHT_CH}ch`,
        duration: 0.6,
        ease: "power1.out",
      },
      "<",
    );
    timeline.to(
      copyrightRef.current,
      { rotate: 360, duration: 0.6, ease: "power1.out" },
      "<",
    );

    return () => {
      timeline.kill();
      split.revert();
      // kill() skips onComplete, so an unmount mid-animation would otherwise
      // leave the page stuck on the wait cursor.
      document.body.style.cursor = "";
    };
  }, [isMeasured]);

  const initialPath = `M0 0 L${dimension.width} 0 L${dimension.width} ${dimension.height} Q${dimension.width / 2} ${dimension.height + (dimension.width <= 500 ? 200 : 300)} 0 ${dimension.height}  L0 0`;
  const targetPath = `M0 0 L${dimension.width} 0 L${dimension.width} ${dimension.height} Q${dimension.width / 2} ${dimension.height} 0 ${dimension.height}  L0 0`;

  const curve: Variants = {
    initial: {
      d: initialPath,
      transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] },
    },
    exit: {
      d: targetPath,
      transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1], delay: 0.3 },
    },
  };

  return (
    <motion.div
      variants={slideUp}
      initial="initial"
      exit="exit"
      className={styles.introduction}
    >
      {isMeasured && (
        <>
          <p>
            <span
              className={styles.preloaderCopyrightSymbol}
              ref={copyrightRef}
            >
              ©
            </span>
            <span
              ref={nameRef}
              className={styles.preloaderName}
              style={
                {
                  "--fade-left": `${FADE_LEFT_PX}px`,
                  "--fade-right": `${FADE_RIGHT_CH}ch`,
                } as CSSProperties
              }
            >
              <span ref={codeByNicoRef} className={styles.preloaderCodeByNico}>
                <span ref={codeByRef}>Code by&nbsp;</span>
                <span ref={nicoRef}>Nico</span>
              </span>
              <span ref={buissonRef} className={styles.preloaderBuisson}>
                las Buisson
              </span>
            </span>
          </p>

          <svg>
            <motion.path
              variants={curve}
              initial="initial"
              exit="exit"
            ></motion.path>
          </svg>
        </>
      )}
    </motion.div>
  );
};
