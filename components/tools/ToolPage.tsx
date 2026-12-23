// components/tools/ToolPage.tsx: shared header for the four Glovebox tools.
import { PageHead } from "@/components/site/PageHead";
import { Sign } from "@/components/signs/Sign";

export function ToolPage({ title, lines, intro, children }: { title: string; lines: string[]; intro: string; children: React.ReactNode }) {
  return (
    <>
      <PageHead scene="toolkit" small className="no-print" crumbs={[{ href: "/", label: "Home" }, { href: "/toolkit/", label: "Toolkit" }, { label: title }]} sign={<Sign shape="rectangle" lines={lines} size={140} />} title={title} lead={intro} />
      <div className="container-road py-10">{children}</div>
    </>
  );
}
