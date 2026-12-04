"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SkipLink } from "../a11y/SkipLink";

const siteLinks = [
  { href: "/product", label: "Product" },
  { href: "/security", label: "Security" },
  { href: "/deployment", label: "Deployment" },
  { href: "/docs", label: "Docs" },
];

const docsLinks = [
  { href: "/docs", label: "Overview" },
  { href: "/docs/deployment", label: "Deployment" },
  { href: "/docs/self-host", label: "Self-host" },
  { href: "/docs/security", label: "Security" },
  { href: "/docs/administration", label: "Administration" },
  { href: "/docs/api", label: "API" },
];

const footerLinks = [
  { href: "/product", label: "Product" },
  { href: "/security", label: "Security" },
  { href: "/deployment", label: "Deployment" },
  { href: "/docs", label: "Docs" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/pilot", label: "Request a pilot" },
];

function isCurrent(pathname: string, href: string) {
  if (href === "/" || href === "/docs") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandMark() {
  return (
    <svg className="sig-brand-mark" viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M27.9998 0L10.8691 7.76944L27.9998 15.5389L45.1305 7.76944L27.9998 0ZM27.9998 40.4611L10.8691 48.2306L27.9998 56L45.1305 48.2306L27.9998 40.4611ZM48.2309 10.8691L56.0001 28.0003L48.2309 45.1314L40.4617 28.0003L48.2309 10.8691ZM15.5385 28.0001L7.76923 10.869L0 28.0001L7.76923 45.1313L15.5385 28.0001Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SignalShell({
  children,
  mode = "site",
}: {
  children: ReactNode;
  mode?: "site" | "docs";
}) {
  const pathname = usePathname() ?? "/";
  const isDocs = mode === "docs" || pathname.startsWith("/docs");
  const navLinks = isDocs ? docsLinks : siteLinks;
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return;
      setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div className="signal-site">
      <SkipLink label="Skip to content" />
      <header className="sig-header">
        <div className="sig-wrap sig-header-inner">
          <Link className="sig-brand" href="/">
            <BrandMark />
            <span>
              cognirva<span className="sig-brand-dot">.</span>
              {isDocs ? <span className="sig-brand-suffix"> docs</span> : null}
            </span>
          </Link>

          <nav className="sig-nav" aria-label={isDocs ? "Documentation navigation" : "Main navigation"}>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="sig-actions">
            {isDocs ? (
              <Link className="sig-button sig-button-secondary" href="/">
                Back to site
              </Link>
            ) : null}
            <Link className="sig-button sig-button-primary" href="/pilot">
              Request a pilot
            </Link>
          </div>

          <button
            ref={menuButtonRef}
            className="sig-menu-button"
            type="button"
            aria-expanded={open}
            aria-controls="signal-mobile-menu"
            onClick={() => setOpen((current) => !current)}
          >
            Menu
          </button>
        </div>

        <div ref={menuRef} className="sig-mobile-menu" id="signal-mobile-menu" hidden={!open}>
          <nav aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
            {isDocs ? <Link href="/">Back to site</Link> : null}
            <Link href="/pilot">Request a pilot</Link>
          </nav>
        </div>
      </header>

      <main id="main" className="sig-main">
        {children}
      </main>

      <footer className="sig-footer">
        <div className="sig-wrap">
          <div className="sig-footer-grid">
            <div>
              <Link className="sig-footer-brand" href="/">
                <BrandMark />
                <span>cognirva.</span>
              </Link>
              <p className="sig-footer-note">
                A private knowledge workspace with an inspectable path from question to citation. Built by Crafyne.
              </p>
            </div>
            <nav className="sig-footer-links" aria-label="Footer navigation">
              {footerLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="sig-footer-bottom">
            <span>Cognirva by Crafyne · 2026</span>
            <span>Synthetic data only. The pilot form does not send a request.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
