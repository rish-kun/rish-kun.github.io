import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string; children: ReactNode };

export const isExternal = (href: string) => /^https?:\/\//.test(href);
const isFile = (href: string) => /\.(pdf|json|xml|txt)$/.test(href);

/**
 * One link component for everything: next/link for internal routes, a new
 * tab for external URLs, and a plain anchor for mailto: and files.
 */
export function SmartLink({ href, children, ...rest }: Props) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  if (href.startsWith("mailto:") || href.startsWith("#") || isFile(href)) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...rest}>
      {children}
    </Link>
  );
}
