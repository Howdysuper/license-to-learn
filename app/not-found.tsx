// app/not-found.tsx: the 404 page, a "Wrong Turn" sign with routes back.
import Link from "next/link";
import { Sign } from "@/components/signs/Sign";

export default function NotFound() {
  return (
    <div className="container-road grid items-center gap-10 py-20 md:grid-cols-[auto_minmax(0,1fr)]">
      <Sign shape="octagon" lines={["WRONG", "TURN"]} size={200} label="Wrong turn sign" />
      <div>
        <h1 className="text-[clamp(2.8rem,6.5vw,5rem)] font-black">Wrong turn.</h1>
        <p className="mt-3 max-w-[46ch] text-xl">This page isn&apos;t on the map. Let&apos;s get you back on the route.</p>
        <ul className="mt-6 flex flex-wrap gap-3">
          <li><Link href="/" className="btn btn-primary">Home</Link></li>
          <li><Link href="/garage/" className="btn btn-secondary">My progress</Link></li>
          <li><Link href="/modules/" className="btn btn-quiet">Modules</Link></li>
          <li><Link href="/glossary/" className="btn btn-quiet">Glossary</Link></li>
        </ul>
      </div>
    </div>
  );
}
