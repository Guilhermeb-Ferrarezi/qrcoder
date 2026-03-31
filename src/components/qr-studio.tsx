"use client";

import Image from "next/image";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { normalizeHttpUrl } from "@/lib/url";

const EXAMPLE_LINK = "https://www.seusite.com/oferta?origem=qr";

const linkPresets = [
  {
    label: "Site",
    value: "https://www.seusite.com",
  },
  {
    label: "WhatsApp",
    value: "https://wa.me/5511999999999",
  },
  {
    label: "Menu",
    value: "https://cardapio.exemplo.com/hoje",
  },
] as const;

const placeholderSquares = Array.from({ length: 25 }, (_, index) => index);

type StudioMode = "image" | "link";

type CreatedItem = {
  slug: string;
  kind: StudioMode;
  title: string | null;
  targetUrl: string | null;
  imagePath: string | null;
  originalFilename: string | null;
  shortPath: string;
};

function toAbsoluteUrl(path: string) {
  if (typeof window === "undefined") {
    return path;
  }

  return new URL(path, window.location.origin).toString();
}

function createQrDownloadName(shortPath: string) {
  const slug = shortPath.split("/").at(-1) || "code";
  return `qr-${slug}.png`;
}

function truncateValue(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 3)}...`;
}

function getStatusTone({
  createdItem,
  formError,
}: {
  createdItem: CreatedItem | null;
  formError: string;
}) {
  if (formError) {
    return "bg-rose-400/14 text-rose-100";
  }

  if (createdItem) {
    return "bg-emerald-400/14 text-emerald-100";
  }

  return "bg-white/8 text-slate-300";
}

export function QrStudio() {
  const [mode, setMode] = useState<StudioMode>("link");
  const [title, setTitle] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [linkValue, setLinkValue] = useState(EXAMPLE_LINK);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [localImagePreview, setLocalImagePreview] = useState("");
  const [createdItem, setCreatedItem] = useState<CreatedItem | null>(null);
  const [generatedDataUrl, setGeneratedDataUrl] = useState("");
  const [formError, setFormError] = useState("");
  const [statusMessage, setStatusMessage] = useState(
    "Cole um link ou envie uma imagem para gerar a rota curta.",
  );
  const [copyLabel, setCopyLabel] = useState("Copiar rota");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);

  const linkValidation = normalizeHttpUrl(linkValue);
  const shortUrl = createdItem ? toAbsoluteUrl(createdItem.shortPath) : "";
  const qrDownloadName = createdItem
    ? createQrDownloadName(createdItem.shortPath)
    : "qr-code.png";
  const canShare = shortUrl.length > 0 && generatedDataUrl.length > 0;
  const hasRequiredTarget =
    mode === "link"
      ? linkValidation.normalizedValue.length > 0 &&
        !linkValidation.errorMessage
      : imageFile !== null;
  const previewToneClass = getStatusTone({
    createdItem,
    formError,
  });
  const previewStatusLabel = formError
    ? "Revisar"
    : isSubmitting
      ? "Salvando"
      : createdItem
        ? "Ativo"
        : "Rascunho";

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!shortUrl) {
      setGeneratedDataUrl("");
      return;
    }

    let isActive = true;

    void QRCode.toDataURL(shortUrl, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 720,
      color: {
        dark: "#0f172a",
        light: "#f8fafc",
      },
    })
      .then((dataUrl) => {
        if (!isActive) {
          return;
        }

        setGeneratedDataUrl(dataUrl);
      })
      .catch(() => {
        if (!isActive) {
          return;
        }

        setGeneratedDataUrl("");
        setFormError("A rota foi criada, mas o QR nao conseguiu ser renderizado.");
      });

    return () => {
      isActive = false;
    };
  }, [shortUrl]);

  useEffect(() => {
    if (!imageFile) {
      setLocalImagePreview("");
      return;
    }

    const nextPreview = URL.createObjectURL(imageFile);
    setLocalImagePreview(nextPreview);

    return () => {
      URL.revokeObjectURL(nextPreview);
    };
  }, [imageFile]);

  useEffect(() => {
    setCopyLabel("Copiar rota");
  }, [shortUrl]);

  function resetResult(nextStatusMessage?: string) {
    setCreatedItem(null);
    setGeneratedDataUrl("");
    setFormError("");

    if (nextStatusMessage) {
      setStatusMessage(nextStatusMessage);
    }
  }

  function handleModeChange(nextMode: StudioMode) {
    if (nextMode === mode) {
      return;
    }

    setMode(nextMode);
    resetResult(
      nextMode === "link"
        ? "Cole um link para criar um redirecionador curto."
        : "Envie uma imagem para abrir o arquivo original direto.",
    );
  }

  function handleLinkChange(nextValue: string) {
    setLinkValue(nextValue);
    resetResult("Destino alterado. Gere uma nova rota quando quiser.");
  }

  function handleTitleChange(nextValue: string) {
    setTitle(nextValue);
    resetResult("Titulo atualizado. Gere uma nova rota para publicar.");
  }

  function handleSlugChange(nextValue: string) {
    setCustomSlug(nextValue);
    resetResult("Slug opcional atualizado.");
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] || null;
    setImageFile(nextFile);
    resetResult(
      nextFile
        ? "Imagem pronta. Agora e so criar a rota curta."
        : "Selecione uma imagem para continuar.",
    );
  }

  function applyLinkPreset(nextValue: string) {
    setLinkValue(nextValue);
    resetResult("Preset aplicado. Gere a rota curta para publicar.");
  }

  async function handleCopy() {
    if (!shortUrl) {
      return;
    }

    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopyLabel("Copiado");

      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }

      copyTimeoutRef.current = window.setTimeout(() => {
        setCopyLabel("Copiar rota");
      }, 1800);
    } catch {
      setCopyLabel("Falhou");

      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }

      copyTimeoutRef.current = window.setTimeout(() => {
        setCopyLabel("Copiar rota");
      }, 1800);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setGeneratedDataUrl("");
    setCreatedItem(null);
    setFormError("");

    try {
      const formData = new FormData();
      formData.set("kind", mode);

      if (title.trim()) {
        formData.set("title", title.trim());
      }

      if (customSlug.trim()) {
        formData.set("slug", customSlug.trim());
      }

      if (mode === "link") {
        if (linkValidation.errorMessage || !linkValidation.normalizedValue) {
          throw new Error(
            linkValidation.errorMessage ||
              "Informe uma URL ou envie uma foto antes de criar a rota.",
          );
        }

        formData.set("targetUrl", linkValidation.normalizedValue);
      } else {
        if (!imageFile) {
          throw new Error(
            "Informe uma URL ou envie uma foto antes de criar a rota.",
          );
        }

        formData.set("imageFile", imageFile);
      }

      const response = await fetch("/api/qr-items", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        error?: string;
        item?: CreatedItem;
      };

      if (!response.ok || !payload.item) {
        throw new Error(payload.error || "Nao foi possivel criar a rota curta.");
      }

      setCreatedItem(payload.item);
      setStatusMessage(
        payload.item.kind === "link"
          ? "Rota curta criada. O QR agora redireciona para o destino final."
          : "Rota curta criada. O QR agora abre a imagem original direto.",
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Nao foi possivel criar a rota curta agora.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const previewMetaLabel =
    createdItem?.kind === "image" ? "Arquivo" : "Destino";
  const previewMetaValue =
    createdItem?.kind === "image"
      ? createdItem.originalFilename || "aguardando"
      : createdItem?.targetUrl || linkValidation.normalizedValue || "aguardando";
  const currentShortPath = createdItem?.shortPath || "/q/slug";
  const currentKindLabel =
    createdItem?.kind === "image"
      ? "Imagem original"
      : createdItem?.kind === "link"
        ? "Redirecionador"
        : mode === "image"
          ? "Imagem original"
          : "Redirecionador";

  return (
    <section className="relative overflow-hidden rounded-[38px] border border-white/10 bg-[linear-gradient(180deg,_rgba(2,6,23,0.96)_0%,_rgba(8,15,31,0.98)_100%)] p-5 text-white shadow-[0_36px_120px_rgba(2,6,23,0.42)] sm:p-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(251,146,60,0.18),_transparent_26%),radial-gradient(circle_at_bottom_left,_rgba(45,212,191,0.15),_transparent_24%),linear-gradient(180deg,_rgba(255,255,255,0.05)_0%,_rgba(255,255,255,0)_100%)]" />

      <div className="relative space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-xs uppercase tracking-[0.26em] text-orange-100/80">
              Studio de rotas curtas
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.06em] text-balance text-stone-50 sm:text-[2rem]">
              Gere QR para link ou imagem usando /q/[slug].
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              O destino final fica salvo no backend. Link redireciona, imagem
              abre o arquivo original direto, e o QR sempre aponta para uma
              rota curta do seu app.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-sm text-stone-200">
            {formError
              ? "Revisar configuracao"
              : isSubmitting
                ? "Criando rota..."
                : createdItem
                  ? "Rota pronta"
                  : "Aguardando envio"}
          </div>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,_rgba(255,255,255,0.07)_0%,_rgba(255,255,255,0.03)_100%)] p-4 sm:p-5">
          <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,_rgba(15,23,42,0.98)_0%,_rgba(8,15,31,0.98)_100%)] p-4 text-stone-50 shadow-[0_30px_80px_rgba(2,6,23,0.34)] sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                  Preview
                </p>
                <p className="mt-1 text-lg font-semibold tracking-[-0.04em] text-stone-50">
                  QR apontando para a rota curta
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${previewToneClass}`}
              >
                {previewStatusLabel}
              </span>
            </div>

            <div className="mt-5 rounded-[28px] border border-white/8 bg-slate-950/55 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-[24px] bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.10),_transparent_35%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] p-6">
                <div className="pointer-events-none absolute inset-5 rounded-[22px] border border-dashed border-slate-300/60" />

                {canShare ? (
                  <Image
                    alt="QR Code gerado a partir da rota curta criada"
                    className="relative w-full max-w-[290px] rounded-[30px] bg-white p-5 shadow-[0_24px_50px_rgba(15,23,42,0.16)]"
                    height={340}
                    src={generatedDataUrl}
                    unoptimized
                    width={340}
                  />
                ) : mode === "image" && localImagePreview ? (
                  <div className="relative w-full max-w-[290px] space-y-4 text-center">
                    <div
                      className="mx-auto aspect-square w-full rounded-[30px] border border-slate-200/70 bg-cover bg-center shadow-[0_20px_40px_rgba(15,23,42,0.12)]"
                      style={{
                        backgroundImage: `url(${localImagePreview})`,
                      }}
                    />
                    <p className="text-sm leading-6 text-slate-500">
                      A imagem ja esta selecionada. Quando salvar, o QR vai
                      abrir o arquivo original dela direto.
                    </p>
                  </div>
                ) : (
                  <div className="relative flex max-w-[290px] flex-col items-center gap-5 text-center">
                    <div className="grid grid-cols-5 gap-2 rounded-[28px] bg-white px-5 py-5 shadow-[0_20px_40px_rgba(15,23,42,0.08)]">
                      {placeholderSquares.map((square) => (
                        <span
                          key={square}
                          className={`h-6 w-6 rounded-md ${
                            square % 4 === 0 || square % 7 === 0
                              ? "bg-slate-900"
                              : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="max-w-[240px] text-sm leading-6 text-slate-500">
                      Crie a rota curta para renderizar o QR final e baixar o
                      PNG pronto para uso.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[22px] border border-white/8 bg-white/[0.04] px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Rota
                  </p>
                  <p className="mt-2 break-all font-mono text-sm text-stone-50">
                    {currentShortPath}
                  </p>
                </div>
                <div className="rounded-[22px] border border-white/8 bg-white/[0.04] px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Modo
                  </p>
                  <p className="mt-2 font-medium text-stone-50">
                    {currentKindLabel}
                  </p>
                </div>
                <div className="rounded-[22px] border border-white/8 bg-white/[0.04] px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    {previewMetaLabel}
                  </p>
                  <p className="mt-2 break-all font-medium text-stone-50">
                    {truncateValue(previewMetaValue, 64)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <form
          className="rounded-[32px] border border-white/10 bg-white/[0.04] p-4 backdrop-blur sm:p-5"
          onSubmit={handleSubmit}
        >
          <div className="flex flex-wrap gap-2">
            {(["link", "image"] as const).map((option) => {
              const isActive = option === mode;

              return (
                <button
                  key={option}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-amber-300 text-slate-950"
                      : "border border-white/10 bg-white/[0.04] text-stone-200 hover:border-white/20 hover:bg-white/[0.08]"
                  }`}
                  onClick={() => handleModeChange(option)}
                  type="button"
                >
                  {option === "link" ? "Link curto" : "Imagem original"}
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-3">
              <label
                className="block text-sm font-medium text-stone-100"
                htmlFor="title-input"
              >
                Titulo opcional
              </label>
              <div className="rounded-[26px] border border-white/10 bg-slate-950/75 p-2">
                <div className="flex items-center gap-3 rounded-[20px] bg-white/[0.04] px-4 py-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                  <input
                    className="w-full bg-transparent text-base text-stone-50 outline-none placeholder:text-slate-400"
                    id="title-input"
                    onChange={(event) => handleTitleChange(event.target.value)}
                    placeholder="Ex.: Menu da casa ou Catalogo de abril"
                    type="text"
                    value={title}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label
                className="block text-sm font-medium text-stone-100"
                htmlFor="slug-input"
              >
                Slug opcional
              </label>
              <div className="rounded-[26px] border border-white/10 bg-slate-950/75 p-2">
                <div className="flex items-center gap-3 rounded-[20px] bg-white/[0.04] px-4 py-4">
                  <span className="text-sm text-slate-400">/q/</span>
                  <input
                    className="w-full bg-transparent text-base text-stone-50 outline-none placeholder:text-slate-400"
                    id="slug-input"
                    onChange={(event) => handleSlugChange(event.target.value)}
                    placeholder="promo-marco"
                    spellCheck={false}
                    type="text"
                    value={customSlug}
                  />
                </div>
              </div>
              <p className="text-sm leading-6 text-slate-300">
                Use letras, numeros e hifen. Se deixar vazio, o slug sai
                automatico.
              </p>
            </div>
          </div>

          {mode === "link" ? (
            <>
              <div className="mt-5 space-y-3">
                <label
                  className="block text-sm font-medium text-stone-100"
                  htmlFor="link-input"
                >
                  Link de destino
                </label>
                <div className="rounded-[26px] border border-white/10 bg-slate-950/75 p-2">
                  <div className="flex items-center gap-3 rounded-[20px] bg-white/[0.04] px-4 py-4">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                    <input
                      className="w-full bg-transparent text-base text-stone-50 outline-none placeholder:text-slate-400"
                      id="link-input"
                      onChange={(event) => handleLinkChange(event.target.value)}
                      placeholder="seusite.com/pagina"
                      spellCheck={false}
                      type="text"
                      value={linkValue}
                    />
                  </div>
                </div>
                <p className="text-sm leading-6 text-slate-300">
                  O QR vai abrir sua rota curta e redirecionar para{" "}
                  <span className="font-mono text-stone-100">
                    {linkValidation.normalizedValue || "o destino final"}
                  </span>
                  .
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {linkPresets.map((preset) => (
                  <button
                    key={preset.label}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-stone-200 transition hover:border-white/20 hover:bg-white/[0.08]"
                    onClick={() => applyLinkPreset(preset.value)}
                    type="button"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="mt-5 space-y-3">
              <label
                className="block text-sm font-medium text-stone-100"
                htmlFor="image-input"
              >
                Imagem
              </label>
              <label
                className="flex cursor-pointer flex-col gap-3 rounded-[28px] border border-dashed border-white/16 bg-slate-950/70 px-5 py-6 transition hover:border-white/26 hover:bg-slate-950/85"
                htmlFor="image-input"
              >
                <span className="text-sm font-medium text-stone-100">
                  Clique para escolher uma imagem
                </span>
                <span className="text-sm leading-6 text-slate-300">
                  PNG, JPG, WEBP, GIF ou AVIF. Maximo de 8 MB. O arquivo vai
                  para o bucket e a rota curta abre o original direto.
                </span>
                <span className="font-mono text-sm text-amber-100">
                  {imageFile ? imageFile.name : "Nenhum arquivo selecionado"}
                </span>
              </label>
              <input
                accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
                className="sr-only"
                id="image-input"
                onChange={handleImageChange}
                type="file"
              />
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <button
              className="inline-flex items-center justify-center rounded-[22px] bg-amber-200 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isSubmitting || !hasRequiredTarget}
              type="submit"
            >
              {isSubmitting
                ? "Criando..."
                : mode === "link"
                  ? "Criar rota do link"
                  : "Criar rota da imagem"}
            </button>

            {canShare ? (
              <a
                className="inline-flex items-center justify-center rounded-[22px] border border-white/12 bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-stone-100 transition hover:border-white/20 hover:bg-white/[0.08]"
                download={qrDownloadName}
                href={generatedDataUrl}
              >
                Baixar PNG
              </a>
            ) : (
              <button
                className="rounded-[22px] bg-white/12 px-5 py-3.5 text-sm font-semibold text-stone-300/70"
                disabled
                type="button"
              >
                Baixar PNG
              </button>
            )}

            <button
              className="rounded-[22px] border border-white/12 bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-stone-100 transition hover:border-white/20 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!shortUrl}
              onClick={handleCopy}
              type="button"
            >
              {copyLabel}
            </button>
          </div>

          {createdItem ? (
            <div className="mt-3">
              <a
                className="inline-flex items-center justify-center rounded-[22px] border border-white/12 bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-stone-100 transition hover:border-white/20 hover:bg-white/[0.08]"
                href={createdItem.shortPath}
                rel="noreferrer"
                target="_blank"
              >
                Abrir rota curta
              </a>
            </div>
          ) : null}

          <div
            aria-live="polite"
            className={`mt-5 rounded-[24px] border px-4 py-4 text-sm leading-6 ${
              formError
                ? "border-rose-300/20 bg-rose-300/10 text-rose-100"
                : "border-white/10 bg-slate-900/50 text-slate-200"
            }`}
          >
            {formError || statusMessage}
          </div>

          <div className="mt-4 rounded-[24px] bg-slate-900/80 px-4 py-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
              URL curta final
            </p>
            <p className="mt-2 break-all font-mono text-sm text-stone-100">
              {shortUrl || "Aguardando criacao da rota /q/slug"}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
