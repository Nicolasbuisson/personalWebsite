"use client";
import { useLayoutEffect, useRef, useState } from "react";
import styles from "./header.module.css";
import { Nav } from "../nav/nav";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Copyright } from "../copyright/copyright";
import { FlipLink } from "../flipLink/flipLink";
import { useLenis } from "lenis/react";

const navItems = [
  {
    title: "Work",
    href: "/work",
  },
  {
    title: "About",
    href: "/about",
  },
  {
    title: "Contact",
    href: "/contact",
  },
];

type HeaderProps = {
  onWhite?: boolean;
};

export const Header = ({ onWhite = false }: HeaderProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const burger = useRef<HTMLDivElement>(null);
  const pastHero = useRef<boolean>(false);
  const inFooter = useRef<boolean>(false);

  const lenis = useLenis(); // to enable/disable scrolling

  // burger only shows between the hero and the footer
  const updateVisibility = () => {
    if (!burger.current) return;
    gsap.to(burger.current, {
      scale: pastHero.current && !inFooter.current ? 1 : 0,
      duration: 0.25,
      ease: "power1.out",
    });
  };

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const heroTrigger = ScrollTrigger.create({
      start: 0,
      end: () => window.innerHeight,
      onLeave: () => {
        pastHero.current = true;
        updateVisibility();
      },
      onEnterBack: () => {
        pastHero.current = false;
        updateVisibility();
      },
    });

    // hide the burger in the footer on smaller screens only. Triggers created
    // inside mm.add are killed automatically when the query stops matching
    const mm = gsap.matchMedia();
    mm.add("(max-width: 1080px)", () => {
      const footer = document.querySelector("[data-footer]");
      if (!footer) return; // not every page has a footer
      ScrollTrigger.create({
        trigger: footer,
        start: "top 100px",
        onEnter: () => {
          inFooter.current = true;
          updateVisibility();
        },
        onLeaveBack: () => {
          inFooter.current = false;
          updateVisibility();
        },
      });
      return () => {
        // resized past 1080px while in the footer: show the burger again
        inFooter.current = false;
        updateVisibility();
      };
    });

    return () => {
      heroTrigger.kill();
      mm.revert();
    };
  }, []);

  return (
    <>
      <div ref={burger} className={styles.header}>
        <div
          onClick={() => {
            if (isOpen) {
              updateVisibility(); // closing
            } else {
              gsap.to(burger.current, {
                scale: 1, // opening
                duration: 0.25,
                ease: "power1.out",
              });
            }
            isOpen ? lenis?.start() : lenis?.stop();
            setIsOpen(!isOpen);
          }}
          className={styles.button}
        >
          <div
            className={`${styles.burger} ${isOpen ? styles.burgerActive : ""}`}
          ></div>
        </div>
      </div>
      <Nav isOpen={isOpen} />
      <nav className={`${styles.nav} ${onWhite ? styles.onWhite : ""}`}>
        <Copyright />
        <li className={styles.menuLabel}>
          <FlipLink
            label={"Menu"}
            onClick={() => {
              // opening
              gsap.to(burger.current, {
                scale: 1,
                delay: 0.5,
                duration: 0.25,
                ease: "power1.out",
              });
              lenis?.stop();
              setIsOpen(!isOpen);
            }}
          />
          <div className={styles.indicator} />
        </li>
        <ul>
          {navItems.map((item) => {
            return (
              <li key={item.title} className={styles.headerNavLink}>
                <FlipLink href={item.href} label={item.title} />
                <div className={styles.indicator} />
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
};
