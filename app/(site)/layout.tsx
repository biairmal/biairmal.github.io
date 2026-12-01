import MainLayout from "@/components/MainLayout";

// The v1 site's header, footer and smooth scroll (/v1, /v2, /v3, /blogs). The home page sits outside this group: it brings its own.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <MainLayout>{children}</MainLayout>;
}
