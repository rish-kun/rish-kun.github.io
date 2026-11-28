"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import type { Tree as TreeData, TreeNode } from "@/lib/nav";
import { Icon } from "@/components/ui/Icon";
import { PageIcon } from "@/components/ui/PageIcon";
import { SmartLink } from "@/components/ui/SmartLink";

interface Props {
  tree: TreeData;
  /**
   * sidebar: the databases start open. drawer: everything starts closed
   * except the branch you are in, and rows are tall enough for a thumb.
   */
  variant?: "sidebar" | "drawer";
}

const clean = (p: string) => (p.endsWith("/") ? p : `${p}/`);
const isPage = (href: string) => href.startsWith("/") && !href.includes("#") && !/\.[a-z0-9]+$/i.test(href);

/** True when `pathname` is this node's page or one of its child pages. */
const within = (node: TreeNode, pathname: string) =>
  isPage(node.href) && node.href !== "/" && pathname.startsWith(node.href);

function RowLink({ node, pathname, depth }: { node: TreeNode; pathname: string; depth: number }) {
  const exact = isPage(node.href) && node.href === pathname;
  // aria-current marks the exact page only; a parent of the open page is styled, not announced as current.
  const parent = !exact && !!node.children && within(node, pathname);
  return (
    <SmartLink
      href={node.href}
      className="trow"
      style={{ "--d": depth } as React.CSSProperties}
      aria-current={exact ? "page" : undefined}
      data-within={parent ? "" : undefined}
    >
      <PageIcon icon={node.icon} hue={node.hue} size="sm" />
      <span className="t">{node.label}</span>
      {node.count !== undefined && (
        <span className="n" aria-label={`${node.count} pages`}>
          {node.count}
        </span>
      )}
      {node.note && (
        <span className="n">
          {node.note}
          <Icon name="ext" size={11} />
        </span>
      )}
    </SmartLink>
  );
}

function Branch({
  node,
  pathname,
  open,
  toggle,
}: {
  node: TreeNode;
  pathname: string;
  open: boolean;
  toggle: () => void;
}) {
  const id = useId();
  return (
    <li>
      <div className="rw">
        <RowLink node={node} pathname={pathname} depth={0} />
        <button
          type="button"
          className="twist"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${open ? "Collapse" : "Expand"} ${node.label}`}
          onClick={toggle}
        >
          <Icon name="chev" size={12} />
        </button>
      </div>
      <ul id={id} hidden={!open}>
        {node.children!.map((child) => (
          <li key={child.href}>
            <RowLink node={child} pathname={pathname} depth={1} />
          </li>
        ))}
      </ul>
    </li>
  );
}

/** The collapsible page tree. The same component fills the sidebar and the mobile drawer. */
export function Tree({ tree, variant = "sidebar" }: Props) {
  const pathname = clean(usePathname() || "/");
  const branches = tree.pages.filter((n) => n.children?.length);

  const initial = () =>
    new Set(
      branches
        .filter((n) => within(n, pathname) || (variant === "sidebar" && n.children!.some((c) => isPage(c.href))))
        .map((n) => n.href),
    );
  const [open, setOpen] = useState(initial);

  // Arriving in a branch opens it; nothing closes on its own.
  useEffect(() => {
    const here = branches.find((n) => within(n, pathname));
    if (here) setOpen((prev) => (prev.has(here.href) ? prev : new Set(prev).add(here.href)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const toggle = (href: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(href)) next.delete(href);
      else next.add(href);
      return next;
    });

  return (
    <nav className={`tree tree-${variant}`} aria-label="Pages">
      {tree.pinned.length > 0 && (
        <>
          <h2 className="tree-l">
            <Icon name="pin" size={12} />
            Start here
          </h2>
          <ul>
            {tree.pinned.map((node) => (
              <li key={node.href}>
                <RowLink node={node} pathname="" depth={0} />
              </li>
            ))}
          </ul>
          <h2 className="tree-l">Pages</h2>
        </>
      )}
      <ul>
        {tree.pages.map((node) =>
          node.children?.length ? (
            <Branch
              key={node.href}
              node={node}
              pathname={pathname}
              open={open.has(node.href)}
              toggle={() => toggle(node.href)}
            />
          ) : (
            <li key={node.href}>
              <RowLink node={node} pathname={pathname} depth={0} />
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
