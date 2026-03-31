import { QrStudio } from "@/components/qr-studio";

const features = [
  {
    title: "Link curto inteligente",
    description: "O QR aponta para /q/slug e redireciona para o destino final sem expor URL gigante.",
  },
  {
    title: "Imagem original direto",
    description: "Envie uma foto para o bucket e faca o QR abrir o arquivo original sem tela intermediaria.",
  },
  {
    title: "Infra pronta para deploy",
    description: "Metadata no Supabase, arquivos no R2 e a mesma rota curta funcionando na Vercel.",
  },
];

const useCases = [
  "Cardapios",
  "Catalogos",
  "Campanhas",
  "Bio de Instagram",
  "Pagamentos",
  "Portfolios",
];

const metrics = [
  {
    value: "2 formatos",
    label: "link ou imagem",
  },
  {
    value: "/q/slug",
    label: "rota curta propria",
  },
  {
    value: "R2 + DB",
    label: "persistencia pronta",
  },
];

const notes = [
  "Slug curto",
  "Imagem original",
  "Pronto para deploy",
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(251,146,60,0.18),_transparent_22%),radial-gradient(circle_at_top_right,_rgba(45,212,191,0.16),_transparent_22%),radial-gradient(circle_at_bottom_left,_rgba(59,130,246,0.18),_transparent_24%),linear-gradient(180deg,_#020617_0%,_#081120_48%,_#0b1328_100%)] text-slate-50">
      <div className="pointer-events-none absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,rgba(248,250,252,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(248,250,252,0.05)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="pointer-events-none absolute left-[-6rem] top-20 h-52 w-52 rounded-full bg-orange-400/30 blur-3xl" />
      <div className="pointer-events-none absolute right-[-4rem] top-24 h-56 w-56 rounded-full bg-teal-300/22 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-4rem] right-20 h-60 w-60 rounded-full bg-sky-400/22 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-6 sm:px-8 lg:px-10 lg:py-8">
        <header className="mb-10 flex items-center justify-between gap-4">
          <span className="inline-flex items-center rounded-full border border-white/10 bg-slate-950/55 px-4 py-2 text-xs font-medium uppercase tracking-[0.26em] text-slate-100 shadow-[0_18px_40px_rgba(2,6,23,0.28)] backdrop-blur">
            QR Transformer
          </span>
          <div className="hidden items-center gap-3 md:flex">
            {notes.map((note) => (
              <span
                key={note}
                className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-xs text-slate-300 backdrop-blur"
              >
                {note}
              </span>
            ))}
          </div>
        </header>

        <section className="grid flex-1 items-start gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-12">
          <div className="space-y-8 pt-4">
            <div className="space-y-5">
              <span className="inline-flex rounded-full border border-amber-300/16 bg-amber-300/10 px-4 py-2 text-sm font-medium text-amber-100 shadow-[0_12px_30px_rgba(249,115,22,0.14)]">
                Do link ou da foto para o mundo fisico
              </span>
              <h1 className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.08em] text-balance text-slate-50 sm:text-6xl lg:text-7xl">
                Crie QR para links e imagens com uma rota curta propria.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
                Agora o fluxo nao para no QR bruto. O app salva o destino no
                backend, publica um slug curto e decide se vai redirecionar um
                site ou abrir a imagem original direto.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {useCases.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-slate-200 shadow-[0_14px_32px_rgba(2,6,23,0.18)]"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {features.map((item) => (
                <article
                  key={item.title}
                  className="rounded-[30px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_24px_70px_rgba(2,6,23,0.2)] backdrop-blur"
                >
                  <h2 className="text-base font-semibold text-slate-50">
                    {item.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>

            <div className="rounded-[34px] border border-white/10 bg-[linear-gradient(135deg,_rgba(2,6,23,0.94)_0%,_rgba(15,23,42,0.84)_100%)] p-6 text-stone-50 shadow-[0_34px_100px_rgba(2,6,23,0.34)]">
              <div className="space-y-6">
                <div className="max-w-lg">
                  <p className="text-xs uppercase tracking-[0.28em] text-orange-200/70">
                    Novo direcionamento visual
                  </p>
                  <p className="mt-3 text-2xl font-semibold tracking-[-0.05em] text-balance">
                    O gerador agora cria uma rota curta propria para abrir
                    sites, fotos e materiais impressos direto no destino final.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {metrics.map((item) => (
                    <div
                      key={item.label}
                      className="min-w-0 rounded-[24px] border border-white/10 bg-white/[0.05] px-4 py-4"
                    >
                      <p className="text-2xl leading-tight font-semibold tracking-[-0.05em] text-stone-50">
                        {item.value}
                      </p>
                      <p className="mt-1 text-sm text-stone-300/78">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <QrStudio />
        </section>
      </div>
    </main>
  );
}
