import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileText, Sparkles, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { cn } from "@/lib/utils";
import { useAssessment } from "@/context/assessment-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Upload Question Paper & Answer Sheets — VedaAI" },
      {
        name: "description",
        content:
          "Upload question papers and student answer sheets to VedaAI and get instant AI-powered evaluation with per-question feedback.",
      },
      { property: "og:title", content: "Upload Question Paper & Answer Sheets — VedaAI" },
      {
        property: "og:description",
        content: "Upload scans or PDFs and let VedaAI evaluate answer sheets in minutes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UploadPage,
});

type Slot = "question" | "answer";

function UploadPage() {
  const navigate = useNavigate();
  const {
  questionPaper,
  answerSheet,
  setQuestionPaper,
  setAnswerSheet,
  extractionStatus,
  startExtraction,
} = useAssessment();
  const inputRefs = {
    question: useRef<HTMLInputElement>(null),
    answer: useRef<HTMLInputElement>(null),
  };

  const pending = extractionStatus === "pending";
  const ready =
  !pending &&
  questionPaper !== null &&
  answerSheet !== null;

  const pick = (slot: Slot) => inputRefs[slot].current?.click();

  const onFile = (slot: Slot, list: FileList | null) => {
    if (pending) return;
  const file = list?.[0];

  if (!file) {
    return;
  }

  if (slot === "question") {
    setQuestionPaper(file);
  } else {
    setAnswerSheet(file);
  }
};

  return (
    <AppShell breadcrumb="Exams">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 sm:py-16">
        <h1 className="text-center font-display text-2xl font-bold tracking-tight sm:text-4xl">
          Upload{" "}
          <span className="highlight-orange px-1 text-orange">
            Question Paper &amp; Answer Sheets
          </span>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          Upload scans/PDFs to get started
        </p>

        {/* Avatar with sparkles */}
        <div className="relative mt-10 mb-10">
          <div className="grid h-24 w-24 place-items-center rounded-full bg-orange-soft ring-8 ring-orange-soft/40">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-primary font-display text-xl font-bold text-primary-foreground">
              AS
            </span>
          </div>
          <Sparkles className="absolute -top-2 -right-3 h-5 w-5 text-orange" />
          <Sparkles className="absolute -bottom-1 -left-4 h-4 w-4 text-orange" />
        </div>

        <div className="grid w-full gap-4 sm:grid-cols-2 sm:gap-6">
          <UploadCard
            title="Upload"
            accent="Question Paper"
            hint="PDF, JPG or PNG"
            file={questionPaper?.name ?? null}
            onPick={() => pick("question")}
            onClear={() => { if (!pending) setQuestionPaper(null); }}
          />
          <UploadCard
            title="Upload"
            accent="Answer Sheet"
            hint="PDF, JPG or PNG"
            file={answerSheet?.name ?? null}
            onPick={() => pick("answer")}
            onClear={() => { if (!pending) setAnswerSheet(null); }}
          />
        </div>

        <input
          ref={inputRefs.question}
          type="file"
          disabled={pending}
          accept=".pdf,image/*"
          className="hidden"
          onChange={(e) => onFile("question", e.target.files)}
        />
        <input
          ref={inputRefs.answer}
          type="file"
          disabled={pending}
          accept=".pdf,image/*"
          className="hidden"
          onChange={(e) => onFile("answer", e.target.files)}
        />

        <button
          disabled={!ready}
          onClick={() => {
            if (startExtraction()) void navigate({ to: "/extracting" });
          }}
          className={cn(
            "mt-10 rounded-full px-8 py-3 text-sm font-semibold transition-all",
            ready
              ? "bg-primary text-primary-foreground shadow-lg hover:scale-[1.03]"
              : "cursor-not-allowed bg-muted text-muted-foreground",
          )}
        >
          Start Evaluating
        </button>

        <p className="mt-6 max-w-md text-center text-xs leading-relaxed text-muted-foreground">
          We accept PDF, JPG and PNG files up to 25 MB. Handwritten and printed
          answer sheets are both supported.
        </p>
      </div>
    </AppShell>
  );
}

function UploadCard({
  title,
  accent,
  hint,
  file,
  onPick,
  onClear,
}: {
  title: string;
  accent: string;
  hint: string;
  file: string | null;
  onPick: () => void;
  onClear: () => void;
}) {
  return (
    <button
      onClick={file ? undefined : onPick}
      className={cn(
        "dashed-upload flex min-h-44 w-full flex-col items-center justify-center gap-3 rounded-2xl bg-card px-6 py-8 text-center",
        file && "border-solid border-success/50 bg-success-soft/40",
      )}
    >
      {file ? (
        <>
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-success-soft">
            <FileText className="h-5 w-5 text-success" />
          </div>
          <span className="max-w-full truncate text-sm font-semibold">{file}</span>
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            onKeyDown={(e) => e.key === "Enter" && onClear()}
            className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
          >
            <X className="h-3 w-3" /> Remove
          </span>
        </>
      ) : (
        <>
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-secondary">
            <UploadCloud className="h-5 w-5 text-muted-foreground" />
          </div>
          <span className="text-base font-semibold">
            {title} <span className="text-orange">{accent}</span>
          </span>
          <span className="text-xs text-muted-foreground">{hint}</span>
        </>
      )}
    </button>
  );
}
