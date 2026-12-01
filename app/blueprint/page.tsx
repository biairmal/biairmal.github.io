import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Moved to the home page", robots: { index: false } };

// /blueprint became the home page. The site is a static export (GitHub Pages), so there is no server redirect;
// a meta refresh forwards old links instead.
export default function BlueprintMoved() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/" />
      <p style={{ padding: 24 }}>
        This page moved to the <Link href="/">home page</Link>.
      </p>
    </>
  );
}
