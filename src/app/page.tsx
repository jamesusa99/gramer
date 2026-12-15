import Link from "next/link";
import { FACE_MODELS } from "@/lib/models";
import { EMOTIONS } from "@/lib/types";
import Results from "@/components/results/Results";
import GgdnResults from "@/components/ggdn-results/GgdnResults";

export default function Home() {
  return (
    <main>
      <section
        id="home"
        className="relative overflow-hidden border-b border-line/80"
      >
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-teal/15 blur-3xl animate-pulse-soft" />
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-amber/10 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:pb-28 lg:pt-24">
          <div>
            <p className="animate-rise font-display text-5xl tracking-tight text-ink sm:text-6xl lg:text-7xl">
              GRAMER
            </p>
            <h1 className="animate-rise-delay-1 mt-5 max-w-xl text-2xl leading-snug text-ink sm:text-3xl">
              Seeing emotion in American Sign Language.
            </h1>
            <p className="animate-rise-delay-2 mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              {/* Translation is turned off. Previous text:
              Upload a signing video, translate it, compare facial emotion models
              before and after fine-tuning, then fuse face and hand motion into one
              affective reading. */}
              Compare facial emotion models before and after fine-tuning, fuse face
              and hand motion, and use our GGDN model to tell grammar markers apart
              from emotion.
            </p>
            <div className="animate-rise-delay-2 mt-8 flex flex-wrap gap-3">
              <Link
                href="/demo"
                className="rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-deep"
              >
                Try the live demo
              </Link>
              <a
                href="#pipeline"
                className="rounded-md border border-line bg-white/70 px-5 py-3 text-sm font-medium text-ink transition hover:border-teal hover:text-teal"
              >
                See the pipeline
              </a>
            </div>
          </div>

          <div className="animate-rise-delay-2 relative min-h-[280px] border border-line bg-ink text-paper">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(247,250,251,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(247,250,251,0.08) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
              }}
            />
            <div className="relative flex h-full flex-col justify-between p-6 sm:p-7">
              <p className="text-xs uppercase tracking-[0.2em] text-teal">
                Keypoint sketch
              </p>
              <svg
                viewBox="0 0 320 220"
                className="mx-auto my-6 w-full max-w-sm"
                aria-hidden
              >
                <circle cx="160" cy="58" r="28" fill="none" stroke="#0f7c7c" strokeWidth="2" />
                <path
                  d="M160 86 v54 M160 110 l-42 28 M160 110 l42 28 M160 140 l-30 48 M160 140 l30 48"
                  fill="none"
                  stroke="#f7fafb"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M118 138 c-18 8 -28 24 -26 40 M202 138 c18 8 28 24 26 40"
                  fill="none"
                  stroke="#c9853a"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <text x="96" y="36" fill="#0f7c7c" fontSize="11">
                  face emotion
                </text>
                <text x="210" y="176" fill="#c9853a" fontSize="11">
                  hand motion
                </text>
              </svg>
              <p className="text-sm leading-relaxed text-paper/75">
                Grammar markers stay separate from feeling — brows for questions,
                face and hands for affect.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pipeline" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-teal">
          Pipeline
        </p>
        <h2 className="mt-3 font-display text-3xl tracking-tight text-ink sm:text-4xl">
          {/* Three steps on one video */}
          Three ways to read emotion in signing
        </h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          {/* Each stage is an independent API so you can swap in real translation and
          emotion models without rewriting the UI. */}
          We start with the face alone, then add the hands, and finally separate
          grammatical facial markers from emotion with our grammar–emotion
          decoupling network (GGDN).
        </p>

        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            // Translation is turned off. Uncomment to bring the step back.
            // {
            //   n: "01",
            //   title: "Translate",
            //   body: "Your ASL translation model turns the clip into readable text.",
            // },
            {
              n: "01",
              title: "Face emotion",
              body: "Four facial models — two frame-based, two video — each with base and fine-tuned variants for side-by-side comparison.",
            },
            {
              n: "02",
              title: "Face + hands",
              body: "Fuse facial expression with hand trajectory and tempo into a single emotion category.",
            },
            {
              n: "03",
              title: "GGDN: grammar vs emotion",
              body: "Our grammar-gated decoupling network spots frames where the face marks grammar, such as a question, and gives them less weight when deciding the emotion.",
            },
          ].map((item) => (
            <li key={item.n} className="border border-line bg-white/65 p-5">
              <p className="font-mono text-xs text-teal">{item.n}</p>
              <h3 className="mt-3 font-display text-xl text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="models" className="border-y border-line bg-white/50">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-teal">
            Face models
          </p>
          <h2 className="mt-3 font-display text-3xl tracking-tight text-ink sm:text-4xl">
            Four bases, each fine-tunable
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Labels: {EMOTIONS.join(" · ")}.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {FACE_MODELS.map((model) => (
              <article key={model.id} className="border border-line bg-paper/80 p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl text-ink">{model.name}</h3>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-teal">
                    {model.modality}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-soft">{model.modalityLabel}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  {model.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-12">
            <Link
              href="/demo"
              className="inline-flex rounded-md bg-ink px-5 py-3 text-sm font-semibold text-paper transition hover:bg-teal-deep"
            >
              Open the demo workspace
            </Link>
          </div>
        </div>
      </section>
      <Results />
      <GgdnResults />

      <footer className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-10 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>GRAMER · research prototype · mock inference until models are wired</p>
        <p className="font-mono text-xs">{/* /api/translate · */}/api/face-emotion · /api/multimodal</p>
      </footer>
    </main>
  );
}
