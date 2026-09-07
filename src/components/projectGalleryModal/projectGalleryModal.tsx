"use client";
import styles from "./projectGalleryModal.module.css";
import Image from "next/image";
import { motion, Variants } from "framer-motion";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import { EXIT_INSTANTLY } from "@/utils/motion";

interface IProjectGalleryModalProps {
  modalState: ModalState;
  projects: IProjectGalleryItem[];
}

// `left`/`top` already put the node's top-left corner on the cursor, so the
// transform only has to re-center it. No padding compensation here: the
// listener converts the cursor into the gallery's local space instead.
const scaleAnimation: Variants = {
  initial: {
    scale: 0,
    x: "-50%",
    y: "-50%",
  },
  open: {
    scale: 1,
    x: "-50%",
    y: "-50%",
    transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] },
  },
  closed: {
    scale: 0,
    x: "-50%",
    y: "-50%",
    transition: { duration: 0.4, ease: [0.32, 0, 0.67, 1] },
  },
};

export const ProjectGalleryModal = (props: IProjectGalleryModalProps) => {
  const {
    modalState: { active, index },
    projects,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const moveContainerX = gsap.quickTo(containerRef.current, "left", {
      duration: 0.8,
      ease: "power.3",
    });
    const moveContainerY = gsap.quickTo(containerRef.current, "top", {
      duration: 0.8,
      ease: "power.3",
    });
    const moveCursorX = gsap.quickTo(cursorRef.current, "left", {
      duration: 0.5,
      ease: "power.3",
    });
    const moveCursorY = gsap.quickTo(cursorRef.current, "top", {
      duration: 0.5,
      ease: "power.3",
    });

    const modalEventListener = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      // Both nodes are `position: absolute`, so `left`/`top` resolve against
      // `.projectGallery` (the nearest positioned ancestor), not the document.
      // Subtracting the gallery's viewport rect converts the cursor into that
      // local space -- which also folds in scroll and any ancestor translate
      // (Curve's enter offset), so neither needs handling separately.
      const bounds = containerRef.current?.offsetParent?.getBoundingClientRect();
      const originX = bounds?.left ?? 0;
      const originY = bounds?.top ?? 0;

      moveContainerX(clientX - originX);
      moveContainerY(clientY - originY);
      moveCursorX(clientX - originX);
      moveCursorY(clientY - originY);
    };

    window.addEventListener("mousemove", modalEventListener);

    return () => window.removeEventListener("mousemove", modalEventListener);
  }, []);

  return (
    <>
      <motion.div
        ref={containerRef}
        className={styles.modalContainer}
        variants={scaleAnimation}
        initial="initial"
        animate={active ? "open" : "closed"}
        exit={EXIT_INSTANTLY}
      >
        <div className={styles.modalSlider} style={{ top: `${index * -100}%` }}>
          {projects.map((project, index) => {
            return (
              <div
                key={project.title + "-modal"}
                className={styles.modal}
                style={{ backgroundColor: project.color }}
              >
                <Image
                  src={project.imageSrc}
                  height={300}
                  width={300}
                  alt="image"
                />
              </div>
            );
          })}
        </div>
      </motion.div>
      <motion.div
        ref={cursorRef}
        className={styles.cursor}
        variants={scaleAnimation}
        initial="initial"
        animate={active ? "open" : "closed"}
        exit={EXIT_INSTANTLY}
      >
        View
      </motion.div>
    </>
  );
};
