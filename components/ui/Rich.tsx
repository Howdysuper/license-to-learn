// components/ui/Rich.tsx: renders lesson text. [[term]] or [[term|shown text]] become glossary pop-overs,
// {{ref}} becomes a citation chip linking to the References page, **text** is bold, "## " a subheading, "- " a list item.
import { Fragment } from "react";
import { termById } from "@/content/glossary";
import { REFERENCES } from "@/content/references";
import { GlossaryTerm } from "./GlossaryTerm";

/** Finds the term, then sends only that one entry to the browser (not the whole glossary). */
function Term({ id, text }: { id: string; text?: string }) {
  const term = termById(id);
  if (!term) return <>{text ?? id}</>;
  const base = term.term.replace(/\s*\(.*?\)/, "").split(" / ")[0];
  const inline = /^[A-Z]{2}/.test(base) ? base : base.charAt(0).toLowerCase() + base.slice(1);
  return <GlossaryTerm term={{ id: term.id, term: term.term, definition: term.definition, example: term.example }} text={text ?? inline} />;
}

export function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[\[[^\]]+\]\]|\{\{[^}]+\}\}|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("[[")) {
          const [id, shown] = part.slice(2, -2).split("|");
          return <Term key={i} id={id} text={shown} />;
        }
        if (part.startsWith("{{")) {
          const id = part.slice(2, -2);
          const n = REFERENCES.findIndex((r) => r.id === id) + 1;
          return (
            <a key={i} href={`/references/#${id}`} className="cite" aria-label={`Source ${n}: see references`}>
              {n}
            </a>
          );
        }
        if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Block-level renderer: groups "- " lines into lists and turns "## " into h3s. */
export function Rich({ blocks }: { blocks: string[] }) {
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) {
      out.push(
        <ul key={`ul-${out.length}`} className="list-disc">
          {list.map((li, i) => (
            <li key={i}><Inline text={li} /></li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  blocks.forEach((b, i) => {
    if (b.startsWith("- ")) {
      list.push(b.slice(2));
      return;
    }
    flush();
    if (b.startsWith("## ")) out.push(<h3 key={i}>{b.slice(3)}</h3>);
    else out.push(<p key={i}><Inline text={b} /></p>);
  });
  flush();
  return <>{out}</>;
}
