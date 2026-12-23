// components/tools/ToolPage.tsx: shared header for the four Glovebox tools.
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { Sign } from "@/components/signs/Sign";

export function ToolPage({ title, lines, intro, children }: { title: string; lines: string[]; intro: string; children: React.ReactNode }) {
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/toolkit/", label: "Toolkit" }, { label: title }]} />
      <header className="mt-6 grid items-center gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
        <Sign shape="rectangle" lines={lines} size={130} />
        <div>
          <h1 className="text-[clamp(2.6rem,6vw,4.4rem)] font-black">{title}</h1>
          <p className="mt-2 max-w-[60ch] text-xl">{intro}</p>
        </div>
      </header>
      <div className="mt-10">{children}</div>
    </div>
  );
}
