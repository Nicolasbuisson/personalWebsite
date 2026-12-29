"use client";
import styles from "./footer.module.css";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Copyright } from "../copyright/copyright";
import { Socials } from "../socials/socials";
import { Button } from "../button/button";
import { Time } from "../time/time";
import Image from "next/image";
import { EXIT_INSTANTLY } from "@/utils/motion";
import { PageTransitionLink } from "../pageTransition/pageTransitionLink";
import { FooterCurves } from "./footerCurves";
import { WaveHand } from "../waveHand/waveHand";

export const Footer = () => {
  const footerContainerRef = useRef<HTMLDivElement>(null);
  const footerCircleRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: footerContainerRef,
    offset: ["start end", "start start"],
  });

  // make circle the same background as the previous section
  // look for footer inspo online...
  const circleHeight = useTransform(scrollYProgress, [0, 1], [50, 0]);
  // Dennis has a button that leads to contact page, which then shows a form...
  // probably want to do the same
  // create codebynico email address after buying the domain: nico@codebynico.ca?

  return (
    <div className={styles.footerContainer} ref={footerContainerRef} data-footer>
      <motion.div
        style={{ height: circleHeight }}
        className={styles.footerCircleContainer}
        exit={EXIT_INSTANTLY}
      >
        <div className={styles.footerCircle} ref={footerCircleRef}></div>
      </motion.div>
      <div className={styles.footerClipPathContainer}>
        <div className={styles.footerStickyContainer}>
          <footer className={styles.footerSticky}>
            <div className={styles.footerCTA}>
              <h2>Let's Build Something</h2>
              <FooterCurves
                circleRef={footerCircleRef}
                scrollYProgress={scrollYProgress}
              />
              <Button
                isPageLink
                href="/contact"
                className={`${styles.footerCTAButton} waveTrigger`}
              >
                <span className={styles.footerCTAButtonContent}>
                  Get in Touch
                  <WaveHand />
                </span>
              </Button>
            </div>
            <hr className={styles.footerLine} />
            <div className={styles.copyrightContainer}>
              <Copyright fullScreenWidth />
            </div>
            <hr className={styles.footerLine} />
            <div className={styles.footerContent}>
              <div
                className={`${styles.footerContentColumn} ${styles.footerNavColumn}`}
              >
                <h4>Navigation</h4>
                <div className={styles.footerNav}>
                  <PageTransitionLink href="/">Home</PageTransitionLink>
                  <PageTransitionLink href="/work">Work</PageTransitionLink>
                  <PageTransitionLink href="/about">About</PageTransitionLink>
                  <PageTransitionLink href="/contact">
                    Contact
                  </PageTransitionLink>
                </div>
              </div>
              <div
                className={`${styles.footerContentColumn} ${styles.footerLocationColumn}`}
              >
                <h4>Based in</h4>
                <div>Montreal, Canada</div>
              </div>
              <div
                className={`${styles.footerContentColumn} ${styles.footerTimeColumn}`}
              >
                <h4>Local time</h4>
                <Time />
              </div>
              <div
                className={`${styles.footerContentColumn} ${styles.footerSocialsColumn}`}
              >
                <h4>Socials</h4>
                <Socials />
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
