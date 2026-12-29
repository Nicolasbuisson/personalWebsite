import { getImageProps } from "next/image";
import { Header } from "../header/header";
import { SlidingText } from "../slidingText/slidingText";
import styles from "./homeHero.module.css";

// Art direction via <picture>: the browser picks one <source> by media query
// and only downloads that image, unlike two <Image>s toggled with CSS.
const common = {
  alt: "Nicolas Buisson",
  fill: true,
  // Hero is the LCP image: load it right away. `preload` can't be used with
  // getImageProps (it would preload both images).
  loading: "eager",
  fetchPriority: "high",
} as const;

// `sizes` accounts for object-fit: cover. When the screen is taller than the
// image's aspect ratio, the image is scaled to the viewport height, so it
// renders wider than 100vw (image aspect ratio * 100vh).
const {
  props: { srcSet: mobileSrcSet, sizes: mobileSizes },
} = getImageProps({
  ...common,
  src: "/images/nico/heroMobileFixFinal.jpg", // 2:3
  sizes: "(max-aspect-ratio: 2/3) 67vh, 100vw",
});

const {
  props: { srcSet: desktopSrcSet, ...desktopProps },
} = getImageProps({
  ...common,
  src: "/images/nico/heroDesktopFixFinal.jpeg", // 16:9
  sizes: "(max-aspect-ratio: 16/9) 178vh, 100vw",
});

export const HomeHero = () => {
  return (
    <main className={styles.main}>
      <picture>
        <source
          media="(max-width: 480px)"
          srcSet={mobileSrcSet}
          sizes={mobileSizes}
        />
        <img
          {...desktopProps}
          alt={common.alt}
          srcSet={desktopSrcSet}
          className={styles.background}
        />
      </picture>
      <h1 className={styles.title}>
        <span className={styles.titleLeft}>FullStack</span>{" "}
        <span className={styles.titleRight}>Developer</span>
      </h1>
      <Header />
      <SlidingText />
    </main>
  );
};
