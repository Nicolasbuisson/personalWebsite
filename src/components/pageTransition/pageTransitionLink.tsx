import { delayScrollToTop } from "@/utils/motion";
import Link from "next/link";
import { MouseEventHandler, ReactNode } from "react";

interface IProps {
  href: string;
  className?: string;
  children?: ReactNode;
  onMouseEnter?: MouseEventHandler<HTMLAnchorElement>;
  onMouseLeave?: MouseEventHandler<HTMLAnchorElement>;
}

export const PageTransitionLink = (props: IProps) => {
  const { href, className = "", children, onMouseEnter, onMouseLeave } = props;
  return (
    <Link
      href={href}
      onClick={delayScrollToTop}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      scroll={false}
      className={className}
    >
      {children}
    </Link>
  );
};
