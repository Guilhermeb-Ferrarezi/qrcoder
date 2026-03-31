import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,_#020617_0%,_#081120_48%,_#0b1328_100%)] px-6 py-10 text-slate-50">
      <div className="w-full max-w-xl rounded-[32px] border border-white/10 bg-slate-950/70 p-8 text-center shadow-[0_34px_120px_rgba(2,6,23,0.44)]">
        <p className="text-xs uppercase tracking-[0.28em] text-orange-200/70">
          Rota nao encontrada
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-balance">
          Esse slug nao existe ou ja nao esta disponivel.
        </h1>
        <p className="mt-4 text-base leading-8 text-slate-300">
          Gere um novo QR no painel principal para publicar outro link ou outra
          imagem.
        </p>
        <Link
          className="mt-6 inline-flex rounded-[22px] bg-amber-200 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-100"
          href="/"
        >
          Voltar ao inicio
        </Link>
      </div>
    </main>
  );
}
