"use client";
import { CSSProperties, Fragment, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./process.module.css";
import { IProcessSteps, ProcessStep } from "./processStep";

// Nodes of the weaving path, in the units of the processSvg viewBox below.
// Odd steps sit on the left lobe of the curve, even steps on the right one.
const VIEWBOX_WIDTH = 1171;
const VIEWBOX_HEIGHT = 653;
const NODE_X_ODD = 363.01;
const NODE_X_EVEN = 807.99;
// 653 / 8 apart, so the nodes land on 12.5% / 37.5% / 62.5% / 87.5% — the exact
// centres of the map's four equal rows.
const NODE_Y = [81.625, 244.875, 408.125, 571.375];

const steps: IProcessSteps[] = [
  {
    number: "1.",
    title: "Discovery Call",
    subtitle: "30 Min",
    content:
      "A free 30-minute call. I learn about your business, your customers and what success looks like. No commitment, no sales pitch.",
  },
  {
    number: "2.",
    title: "Proposal & Quote",
    subtitle: "30 Min",
    content:
      "A free 30-minute call. I learn about your business, your customers and what success looks like. No commitment, no sales pitch.",
  },
  {
    number: "3.",
    title: "Design & Build",
    subtitle: "30 Min",
    content:
      "A free 30-minute call. I learn about your business, your customers and what success looks like. No commitment, no sales pitch.",
  },
  {
    number: "4.",
    title: "Deploy & Handover",
    subtitle: "30 Min",
    content:
      "A free 30-minute call. I learn about your business, your customers and what success looks like. No commitment, no sales pitch.",
  },
];

// The scrubbed timeline is 1 unit long, so every position below reads as a
// percentage of the scroll animation.
const NODE_STARTS = [0.01, 0.34, 0.67, 0.99];
const POP_OUT_DURATION = 0.05; // 0% -> 130%
const POP_BACK_DURATION = 0.03; // 130% -> 100%
const STEP_DURATION = POP_OUT_DURATION + POP_BACK_DURATION;
const STEP_SLIDE_DISTANCE = 60; // px the step travels in from its own side

// Below 880px there is no curve to follow, so the rows simply rise into place
// one after the other. Unlike the desktop timeline this one is not scrubbed —
// it plays straight through the moment the heading comes into view.
const MOBILE_SLIDE_DISTANCE = 50; // px each row travels up
const MOBILE_DURATION = 0.5; // s for one row
const MOBILE_STAGGER = 0.15; // s between one row and the next

export const Process = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // 880px is where the layout flips, so the animation flips with it: above,
    // the curve is drawn and the steps come in from their own lane; below, the
    // svg is hidden and everything stacks into a single column.
    const mediaQuery = gsap.matchMedia();
    mediaQuery.add("(min-width: 880px)", () => {
      const path = pathRef.current;
      if (!path) return;

      const pathLength = path.getTotalLength();
      // pathLength="1" only exists so the server-rendered curve starts hidden.
      // Drop it now that the dashes run on the path's real user units.
      path.removeAttribute("pathLength");

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: sectionRef.current,
          // The section parks against the top of the viewport and stays there
          // for the whole draw, so the timeline no longer maps onto the
          // section's own height — it maps onto how long we hold the pin.
          start: "top top",
          end: () => "+=" + window.innerHeight * 1.5,
          pin: true,
          // ScrollTrigger inserts a pin-spacer sized to the pin's duration, so
          // whatever follows is pushed down by exactly the scroll distance the
          // timeline consumes. No hand-built sticky wrapper, no magic height.
          pinSpacing: true,
          // Fast scrolling can blow past the pin start by a frame; this lets
          // ScrollTrigger latch slightly early so the section doesn't jump.
          anticipatePin: 1,
          scrub: true,
        },
      });

      // Both numbers have to be spelled out: GSAP number-matches against the
      // dasharray already on the element ("1 1"), so a single value would only
      // replace the dash and leave a 1px gap behind — which renders as a fully
      // drawn curve with a speck travelling along it instead of a draw-on.
      timeline.fromTo(
        path,
        {
          strokeDasharray: `${pathLength} ${pathLength}`,
          strokeDashoffset: pathLength,
        },
        { strokeDashoffset: 0, duration: 1 },
        0,
      );

      NODE_STARTS.forEach((start, index) => {
        const node = nodeRefs.current[index];
        const step = stepRefs.current[index];
        if (!node || !step) return;

        timeline
          .fromTo(
            node,
            { scale: 0 },
            { scale: 1.3, duration: POP_OUT_DURATION, ease: "power2.out" },
            start,
          )
          .to(
            node,
            { scale: 1, duration: POP_BACK_DURATION, ease: "power2.inOut" },
            start + POP_OUT_DURATION,
          );

        // Odd-numbered steps sit in the left lane, even ones in the right lane;
        // each one slides in from the edge it is anchored to.
        const isOdd = index % 2 === 0;
        timeline.fromTo(
          step,
          {
            autoAlpha: 0,
            x: isOdd ? -STEP_SLIDE_DISTANCE : STEP_SLIDE_DISTANCE,
          },
          {
            autoAlpha: 1,
            x: 0,
            duration: STEP_DURATION,
            ease: "power2.out",
          },
          start,
        );
      });
    });

    mediaQuery.add("(max-width: 879px)", () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          // "How I work" is the first thing in the header, and the global reset
          // zeroes margins, so the header's top edge is the heading's top edge.
          trigger: headerRef.current,
          // Fires as that edge crosses into the top quarter of the viewport.
          start: "top 25%",
          // A reveal rather than a scrub: play it through and leave it alone,
          // so scrolling back up doesn't rewind the steps.
          once: true,
        },
      });

      // Each node rises together with the step it belongs to — on this layout
      // the two sit on the same line — and each pair starts a beat after the
      // one above it.
      nodeRefs.current.forEach((node, index) => {
        const step = stepRefs.current[index];
        if (!node || !step) return;

        // xPercent/yPercent are pinned to 0 rather than left unstated. On the
        // desktop layout GSAP folds .processNode's `translate: -50% -50%` into
        // its own transform cache and neutralises the css with an inline
        // `translate: none`. Resizing down runs this tween against that cache,
        // and since it only names `y`, GSAP rewrites the whole matrix and
        // re-applies the stale -50% — parking every node 6px up and 6px left of
        // its step. Naming them here keeps this layout's geometry self-contained.
        timeline.fromTo(
          [node, step],
          { autoAlpha: 0, y: MOBILE_SLIDE_DISTANCE, xPercent: 0, yPercent: 0 },
          {
            autoAlpha: 1,
            y: 0,
            duration: MOBILE_DURATION,
            ease: "power2.out",
          },
          index * MOBILE_STAGGER,
        );
      });
    });

    return () => mediaQuery.revert();
  }, []);

  return (
    <section className={styles.processContainer} ref={sectionRef}>
      <div className={styles.processHeader} ref={headerRef}>
        <div>
          <h2>How I work</h2>
          <h3>
            <span>Four steps. </span>No surprises.
          </h3>
        </div>
        <p className={styles.processHeaderParagraph}>
          Most small businesses get burned by web projects that drag on for
          months and balloon past the original quote. My process is deliberately
          structured for clarity and efficiency. I'm always here for you in case
          anything comes up.
        </p>
      </div>
      <div className={styles.processMap} ref={mapRef}>
        <svg
          className={styles.processSvg}
          viewBox="0 0 1171 653"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          {/* pathLength + the dashes keep the curve hidden until the timeline
              takes over on hydration */}
          <path
            ref={pathRef}
            d="M 363.01 81.625 C 363.01 163.25 807.99 163.25 807.99 244.875 C 807.99 326.5 363.01 326.5 363.01 408.125 C 363.01 489.75 807.99 489.75 807.99 571.375"
            strokeWidth="3"
            strokeLinecap="round"
            pathLength={1}
            strokeDashoffset={1}
            strokeDasharray="1 1"
          ></path>
        </svg>
        {steps.map((step, index) => (
          <Fragment key={step.number}>
            <span
              className={styles.processNode}
              ref={(element) => {
                nodeRefs.current[index] = element;
              }}
              style={
                {
                  "--node-x": `${
                    ((index % 2 === 0 ? NODE_X_ODD : NODE_X_EVEN) /
                      VIEWBOX_WIDTH) *
                    100
                  }%`,
                  "--node-y": `${(NODE_Y[index] / VIEWBOX_HEIGHT) * 100}%`,
                } as CSSProperties
              }
            />
            <ProcessStep
              ref={(element) => {
                stepRefs.current[index] = element;
              }}
              number={step.number}
              title={step.title}
              subtitle={step.subtitle}
              content={step.content}
            />
          </Fragment>
        ))}
      </div>
    </section>
  );
};
