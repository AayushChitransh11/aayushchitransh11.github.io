import { createFileRoute } from "@tanstack/react-router";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Github, GraduationCap, Linkedin } from "lucide-react";
import { portfolioContent, type TimelineEntry } from "@/lib/portfolio-content";
import { portraitUrl } from "@/lib/portrait";

const TITLE = "Aayush Chitransh";
const DESC = "Home page of Aayush Chitransh, Ph.D. candidate at NJIT and software engineer.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SCHOLAR = "https://scholar.google.com/citations?user=2wI2mo8AAAAJ&hl=en";

const social = [
  { l: "GitHub", h: "https://github.com/AayushChitransh11", I: Github },
  { l: "LinkedIn", h: "https://www.linkedin.com/in/aayushchitransh/", I: Linkedin },
  { l: "Google Scholar", h: SCHOLAR, I: GraduationCap },
];

const nav: [string, string][] = [
  ["About", "#about"],
  ["Research", "#research"],
  ["Experience", "#experience"],
  ["Projects", "#projects"],
  ["Publications", "#publications"],
  ["Contact", "#contact"],
];

const { about, researchInterests: interests, experience, education, projects } = portfolioContent;

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="mt-16 scroll-mt-10 text-3xl font-bold">{children}</h2>;
}

function Timeline({ items }: { items: TimelineEntry[] }) {
  return (
    <ul className="mt-6 space-y-5 border-l-2 border-accent/45 pl-6">
      {items.map((e, index) => (
        <li key={index}>
          <p className="text-sm text-muted-foreground">{e.dates}</p>
          <p className="text-lg font-semibold">
            {e.url ? <a href={e.url} target="_blank" rel="noreferrer" className="hover:text-accent">{e.title} ↗</a> : e.title}
          </p>
          <p>{e.organization}</p>
        </li>
      ))}
    </ul>
  );
}

function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let mx = -100, my = -100, dx = -100, dy = -100, raf = 0;
    const move = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY;
      if (inner.current) inner.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    };
    const tick = () => {
      dx += (mx - dx) * 0.15; dy += (my - dy) * 0.15;
      if (dot.current) dot.current.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    document.addEventListener("mousemove", move);
    tick();
    return () => { document.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div ref={dot} className="cursor-dot" />
      <div ref={inner} className="cursor-inner" />
    </>
  );
}

const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  message: z.string().trim().min(1, "Please enter a message").max(1000),
});

// Web3Forms access keys are public by design (they only allow sending to the owner's inbox).
const WEB3FORMS_KEY = "d09f414a-9188-4f77-9303-2ac0c64bf79d";

function ContactForm() {
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const r = contactSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!r.success) { setError(r.error.issues[0]?.message ?? "Invalid input"); return; }
    setError(""); setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: "New message from your portfolio", ...r.data }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (!res.ok || !json.success) throw new Error();
      form.reset(); setStatus("sent");
    } catch {
      setStatus("idle"); setError("Something went wrong. Please email me directly.");
    }
  };
  const field = "w-full rounded-lg border border-input bg-card px-4 py-3 outline-none transition focus:border-primary";
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" placeholder="Your name" maxLength={100} className={field} />
        <input name="email" type="email" placeholder="Your email" maxLength={255} className={field} />
      </div>
      <textarea name="message" rows={5} placeholder="Your message" maxLength={1000} className={field} />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <button type="submit" disabled={status === "sending"} className="rounded-lg disabled:opacity-60 bg-primary px-6 py-3 font-medium text-primary-foreground transition hover:bg-accent">
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
      {status === "sent" && <p className="text-sm text-accent">Thanks! Your message has been sent.</p>}
    </form>
  );
}

function Index() {
  return (
    <>
      <Cursor />
      <main className="mx-auto grid max-w-5xl gap-12 px-6 py-20 md:grid-cols-2">
        <aside className="md:sticky md:top-16 md:self-start md:text-right">
          <p className="text-2xl text-muted-foreground">Home page of</p>
          <h1 className="mt-1 text-5xl font-bold tracking-tight">
            <a href="/" aria-label="Aayush Chitransh — home" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-primary">Aayush Chitransh</a>
          </h1>
          <p className="mt-6 text-xl">Ph.D. Candidate at NJIT</p>
          <a href="mailto:hello@aayushchitransh.com" className="mt-6 block text-lg text-accent hover:underline">
            hello[at]aayushchitransh.com
          </a>
          <div className="mt-3 flex gap-4 text-accent md:justify-end">
            {social.map(({ l, h, I }) => (
              <a key={l} href={h} target="_blank" rel="noreferrer" aria-label={l} title={l} className="transition hover:-translate-y-0.5 hover:text-primary">
                <I size={22} />
              </a>
            ))}
          </div>
          <nav className="mt-8 flex flex-col gap-2 text-lg">
            {nav.map(([l, h]) => (
              <a key={l} href={h} onClick={(e) => { e.preventDefault(); document.querySelector(h ?? "")?.scrollIntoView({ behavior: "smooth" }); }} className="text-accent transition hover:translate-x-1 hover:text-primary">{l}</a>
            ))}
          </nav>
        </aside>

        <section id="about">
          <img src={portraitUrl} alt="Aayush Chitransh speaking at an NJIT podium" className="w-full rounded-2xl border border-border bg-card object-cover shadow-lift" />
          <h2 className="mt-8 text-3xl font-bold">About Me</h2>
          <div className="mt-4 space-y-5 text-lg leading-relaxed">
            {about.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>

          <Heading id="research">Research Interests</Heading>
          <ul className="mt-6 flex flex-wrap gap-2">
            {interests.map((i, index) => (
              <li key={index} className="rounded-full border border-primary/25 bg-card px-4 py-1.5 text-sm font-medium">{i}</li>
            ))}
          </ul>

          <Heading id="experience">Experience</Heading>
          <Timeline items={experience} />

          <Heading id="education">Education</Heading>
          <Timeline items={education} />

          <Heading id="projects">Projects</Heading>
          <div className="mt-6 grid gap-4 sm:grid-cols-2" aria-label="Projects">
            {projects.map((p, index) => {
              const content = <>
                <p className="break-words text-lg font-semibold">{p.title}</p>
                <p className="mt-2 break-words text-sm text-muted-foreground">{p.description}</p>
                {p.url && <p className="mt-3 text-sm text-accent">{p.linkLabel}</p>}
              </>;
              const className = "min-w-0 rounded-lg bg-card p-5 shadow-lift transition hover:-translate-y-1";
              return p.url ? (
                <a key={index} href={p.url} target="_blank" rel="noreferrer" className={className}>{content}</a>
              ) : (
                <article key={index} className={className}>{content}</article>
              );
            })}
          </div>

          <Heading id="publications">Publications</Heading>
          <p className="mt-6 text-lg">
            <a href={SCHOLAR} target="_blank" rel="noreferrer" className="text-accent hover:underline">Google Scholar ↗</a>
          </p>

          <Heading id="contact">Contact</Heading>
          <p className="mt-4 text-lg leading-relaxed">
            Open to research collaborations and industry roles. Reach me at{" "}
            <a href="mailto:hello@aayushchitransh.com" className="text-accent hover:underline">hello[at]aayushchitransh.com</a>.
          </p>
          <ContactForm />
          <footer className="mt-16 text-sm text-muted-foreground">© {new Date().getFullYear()} Aayush Chitransh</footer>
        </section>
      </main>
    </>
  );
}
