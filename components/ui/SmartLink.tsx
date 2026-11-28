import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string };

/** Internal routes go through next/link; everything else is a plain anchor. */
export function SmartLink({ href, children, ...rest }: Props) {
  const internal = href.startsWith("/") && !href.endsWith(".pdf");
  if (internal) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a href={href} {...(external ? { rel: "noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}
