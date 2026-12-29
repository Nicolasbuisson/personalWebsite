"use client";
import styles from "./footer.module.css";
import {
  RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  animate,
  motion,
  motionValue,
  MotionValue,
  useMotionValueEvent,
} from "motion/react";

const WORDS = ["humanly unique", "unforgettable", "genuinely yours"];

const BAND_ENDS = [0.7, 0.75, 0.8];
// where each band stops, as a fraction of the screen width

// The curves are slices of the same shape as footerCircle: an ellipse 120% of
// the screen wide, centred, of which only the middle part is on screen.
const ELLIPSE_WIDTH_RATIO = 1.2;
// How far a curve's ends (at the screen edges) rise above its lowest point,
// as a fraction of the screen width.
const CURVE_DEPTH_RATIO = 0.1;
const BAND_GAP = 16;
const BAND_BORDER = 1;
// each word sits this much further right than the one above it (1rem)
const TEXT_STAGGER = 32;
const MOBILE_BREAKPOINT = 880;

const DRAW_TRANSITION = {
  duration: 1.2,
  ease: [0.76, 0, 0.24, 1] as const,
};
// Eases in like the band, then overshoots its spot slightly (y > 1) and
// settles back. Its start is slow enough that the word stays behind the
// band's front.
const TEXT_TRANSITION = {
  duration: 1.5,
  ease: [0.76, 0, 0.3, 1.3] as const,
};

const getEllipseRadii = (width: number, depth: number) => {
  const rx = (width * ELLIPSE_WIDTH_RATIO) / 2;
  // pick ry so the curve is exactly `depth` higher at the screen edges
  const ry = depth / (1 - Math.sqrt(1 - (width / 2 / rx) ** 2));
  return { rx, ry };
};

const getCurvePath = (
  width: number,
  peakY: number,
  depth: number,
  startX: number,
  endX: number,
) => {
  const { rx, ry } = getEllipseRadii(width, depth);
  const yAt = (x: number) =>
    peakY - ry + ry * Math.sqrt(1 - ((x - width / 2) / rx) ** 2);
  return `M ${startX} ${yAt(startX)} A ${rx} ${ry} 0 0 0 ${endX} ${yAt(endX)}`;
};

// Distance along the curve between two x positions, so text can be placed at
// an x position with textPath's startOffset.
const getCurveLength = (
  width: number,
  depth: number,
  fromX: number,
  toX: number,
) => {
  const { rx, ry } = getEllipseRadii(width, depth);
  const steps = 200;
  const dx = (toX - fromX) / steps;
  let length = 0;
  for (let i = 0; i < steps; i++) {
    const u = (fromX + (i + 0.5) * dx - width / 2) / rx;
    const slope = ((ry / rx) * u) / Math.sqrt(1 - u ** 2);
    length += Math.sqrt(1 + slope ** 2) * dx;
  }
  return length;
};

interface IFooterCurvesProps {
  circleRef: RefObject<HTMLDivElement | null>;
  scrollYProgress: MotionValue<number>;
}

export const FooterCurves = (props: IFooterCurvesProps) => {
  const { circleRef, scrollYProgress } = props;
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(0);
  // useId can contain characters that break url(#id) references
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [drawProgress] = useState(() => WORDS.map(() => motionValue(0)));
  const [textProgress] = useState(() => WORDS.map(() => motionValue(0)));
  const isRevealed = useRef(WORDS.map(() => false));

  const bandWidth = width > 0 && width <= MOBILE_BREAKPOINT ? 16 : 24;
  const depth = width * CURVE_DEPTH_RATIO;
  const topPadding = bandWidth / 2;
  const peakYs = WORDS.map(
    (_, i) => topPadding + depth + bandWidth / 2 + i * (bandWidth + BAND_GAP),
  );
  // room for the last band's border (plus antialiasing) below its stroke
  const bottomPadding = BAND_BORDER + 1;
  const bandsHeight =
    WORDS.length * bandWidth + (WORDS.length - 1) * BAND_GAP + bottomPadding;
  const svgHeight = topPadding + depth + bandsHeight;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(() =>
      setWidth(svg.getBoundingClientRect().width),
    );
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  // A curve is revealed once the bottom of footerCircle has lifted past its
  // lowest point. It then draws itself from left to right. When the circle
  // covers it again it resets, so the entrance replays on the next reveal.
  const updateReveal = () => {
    const circle = circleRef.current;
    const svg = svgRef.current;
    if (!circle || !svg || width === 0) return;
    const circleBottom = circle.getBoundingClientRect().bottom;
    const svgTop = svg.getBoundingClientRect().top;

    peakYs.forEach((peakY, i) => {
      const revealed = circleBottom <= svgTop + peakY;
      if (revealed === isRevealed.current[i]) return;
      isRevealed.current[i] = revealed;
      if (revealed) {
        animate(drawProgress[i], 1, DRAW_TRANSITION);
        animate(textProgress[i], 1, TEXT_TRANSITION);
      } else {
        drawProgress[i].jump(0);
        textProgress[i].jump(0);
      }
    });
  };

  useMotionValueEvent(scrollYProgress, "change", updateReveal);
  // the footer may already be in view on load or after a resize
  useEffect(updateReveal);

  return (
    <div className={styles.footerCurves} style={{ height: bandsHeight }}>
      <svg ref={svgRef} className={styles.footerCurvesSvg} height={svgHeight}>
        {width > 0 &&
          WORDS.map((word, i) => {
            // the path starts past the left edge of the screen so the band's
            // start (and its rounded cap) never shows on screen
            const startX = -(bandWidth + BAND_BORDER);
            const endX = width * BAND_ENDS[i];
            const textX = width / 2 + i * TEXT_STAGGER;
            return (
              <FooterCurve
                key={word}
                id={`${id}-${i}`}
                word={word}
                d={getCurvePath(width, peakYs[i], depth, startX, endX)}
                curveLength={getCurveLength(width, depth, startX, endX)}
                textOffset={getCurveLength(width, depth, startX, textX)}
                bandWidth={bandWidth}
                svgWidth={width}
                svgHeight={svgHeight}
                drawProgress={drawProgress[i]}
                textProgress={textProgress[i]}
              />
            );
          })}
      </svg>
    </div>
  );
};

interface IFooterCurveProps {
  id: string;
  word: string;
  d: string;
  curveLength: number;
  // where the word's centre ends up, as a distance along the curve
  textOffset: number;
  bandWidth: number;
  svgWidth: number;
  svgHeight: number;
  drawProgress: MotionValue<number>;
  textProgress: MotionValue<number>;
}

const FooterCurve = (props: IFooterCurveProps) => {
  const {
    id,
    word,
    d,
    curveLength,
    textOffset,
    bandWidth,
    svgWidth,
    svgHeight,
    drawProgress,
    textProgress,
  } = props;
  const pathId = `${id}-curve`;
  const maskId = `${id}-mask`;
  const textRef = useRef<SVGTextElement>(null);
  const textPathRef = useRef<SVGTextPathElement>(null);
  const [textWidth, setTextWidth] = useState(0);

  // layout effects so the word is measured and moved off the start of the
  // path before the first paint
  useLayoutEffect(() => {
    const measure = () =>
      setTextWidth(textRef.current?.getComputedTextLength() ?? 0);
    measure();
    // the width changes once the web font has loaded
    document.fonts.ready.then(measure);
  }, [word, bandWidth]);

  // The word slides from before the start of the path (where it isn't
  // rendered) to its place. It never passes the band's front, so it's never
  // shown outside the band.
  const updateTextOffset = () => {
    const hiddenOffset = -textWidth / 2 - bandWidth / 2;
    const slide =
      hiddenOffset + (textOffset - hiddenOffset) * textProgress.get();
    const front = drawProgress.get() * curveLength;
    const offset = Math.min(slide, front - textWidth / 2 - bandWidth / 2);
    textPathRef.current?.setAttribute("startOffset", String(offset));
  };

  useMotionValueEvent(drawProgress, "change", updateTextOffset);
  useMotionValueEvent(textProgress, "change", updateTextOffset);
  useLayoutEffect(updateTextOffset);

  return (
    <g>
      {/* draws the band in along its path */}
      <mask
        id={maskId}
        maskUnits="userSpaceOnUse"
        x={0}
        y={0}
        width={svgWidth}
        height={svgHeight}
      >
        <motion.path
          d={d}
          fill="none"
          stroke="white"
          strokeWidth={bandWidth + 2 * BAND_BORDER + 2}
          strokeLinecap="round"
          style={{ pathLength: drawProgress }}
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        {/* a wider white stroke under the band shows as its border */}
        <path
          d={d}
          className={styles.footerCurveBorder}
          strokeWidth={bandWidth + 2 * BAND_BORDER}
          strokeLinecap="round"
        />
        <path
          id={pathId}
          d={d}
          className={styles.footerCurve}
          strokeWidth={bandWidth}
          strokeLinecap="round"
        />
      </g>
      <text
        ref={textRef}
        className={styles.footerCurveText}
        fontSize={bandWidth * 0.9}
        dy="0.35em"
      >
        <textPath ref={textPathRef} href={`#${pathId}`} textAnchor="middle">
          {word}
        </textPath>
      </text>
    </g>
  );
};
