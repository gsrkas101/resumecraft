import { Link, useNavigate } from 'react-router-dom';
import TemplateThumb from '../components/TemplateThumb';
import { IconDownload, IconEye, IconLayout, IconSparkles } from '../components/icons';
import { useResume } from '../store';
import { TEMPLATES } from '../templates/registry';

function Logo() {
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 64 64" className="h-8 w-8">
        <rect width="64" height="64" rx="14" fill="#4f46e5" />
        <rect x="16" y="14" width="32" height="7" rx="3.5" fill="#ffffff" />
        <rect x="16" y="28" width="32" height="4" rx="2" fill="#c7d2fe" />
        <rect x="16" y="37" width="24" height="4" rx="2" fill="#c7d2fe" />
        <rect x="16" y="46" width="28" height="4" rx="2" fill="#c7d2fe" />
      </svg>
      <span className="text-xl font-bold text-slate-900">
        Resume<span className="text-indigo-600">Craft</span>
      </span>
    </span>
  );
}

const FEATURES = [
  {
    icon: <IconSparkles className="h-5 w-5" />,
    title: '100% free, forever',
    text: 'No paywalls, no watermarks, no premium tier. Every template and every feature is free.',
  },
  {
    icon: <IconLayout className="h-5 w-5" />,
    title: 'No sign-up',
    text: 'Start building immediately. No account, no email, no verification — just open and type.',
  },
  {
    icon: <IconEye className="h-5 w-5" />,
    title: 'Private by design',
    text: 'Everything runs in your browser. Your resume is saved on your device and never uploaded.',
  },
  {
    icon: <IconDownload className="h-5 w-5" />,
    title: 'ATS-friendly PDF',
    text: 'Download a pixel-perfect PDF with real selectable text that applicant tracking systems can read.',
  },
];

const STEPS = [
  { n: '1', title: 'Pick a template', text: 'Six professional designs, from timeless serif to modern two-column.' },
  { n: '2', title: 'Fill in your details', text: 'Guided sections with a live preview that updates as you type.' },
  { n: '3', title: 'Download your PDF', text: 'One click, ready to send. Keep a tailored copy for every job — all saved locally.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const setTemplate = useResume((s) => s.setTemplate);

  function useTemplate(id: string) {
    setTemplate(id);
    navigate('/editor');
  }

  return (
    <div className="min-h-screen bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <Link
          to="/editor"
          className="rounded-lg px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
        >
          Open the builder →
        </Link>
      </nav>

      <header className="mx-auto max-w-4xl px-5 pb-14 pt-12 text-center sm:pt-20">
        <p className="mx-auto mb-4 w-fit rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Free · No account · Nothing uploaded
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          A beautiful resume in minutes.
          <br />
          <span className="text-indigo-600">Free. Private. No sign-up.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          Pick a professional template, fill in your details, and download a pixel-perfect PDF.
          Everything happens in your browser — your data never leaves your device.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/editor"
            className="rounded-xl bg-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700"
          >
            Build my resume
          </Link>
          <a
            href="#templates"
            className="rounded-xl border border-slate-300 px-7 py-3.5 text-base font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
          >
            See the templates
          </a>
        </div>
      </header>

      <section className="border-y border-slate-100 bg-slate-50/60">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title}>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600">
                {f.icon}
              </div>
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="templates" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-3xl font-bold text-slate-900">
          Six professional templates
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-slate-600">
          Each one fully customizable — fonts, colors, spacing, section order, Letter or A4.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => useTemplate(t.id)}
              className="group rounded-xl border border-slate-200 p-3 text-left transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg"
            >
              <TemplateThumb templateId={t.id} />
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{t.name}</p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-500">{t.tagline}</p>
                </div>
                <span className="hidden shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white group-hover:inline-block">
                  Use →
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50/60">
        <div className="mx-auto max-w-5xl px-5 py-14">
          <h2 className="text-center text-3xl font-bold text-slate-900">How it works</h2>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-base font-bold text-white">
                  {s.n}
                </div>
                <h3 className="mt-3 font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link
              to="/editor"
              className="rounded-xl bg-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700"
            >
              Start building — it's free
            </Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-5 py-10 text-center text-sm text-slate-500">
        <Logo />
        <p className="mt-2">
          Free forever. No account needed. Your data stays on your device.
        </p>
        <p className="text-xs text-slate-400">
          Fonts are open-source (SIL Open Font License) from Google Fonts.
        </p>
      </footer>
    </div>
  );
}
