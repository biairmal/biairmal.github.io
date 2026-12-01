import MainLayout from "@/components/MainLayout";

// The site's header, footer and smooth scroll. /blueprint sits outside this group: it brings its own.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <MainLayout>{children}</MainLayout>;
}
