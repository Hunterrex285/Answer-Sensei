import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useEffect } from "react";

import { AppShell } from "@/components/app-shell";
import { useAssessment } from "@/context/assessment-context";

export const Route = createFileRoute("/extracting")({
  head: () => ({
    meta: [
      { title: "Extracting answers — VedaAI" },
      { name: "description", content: "VedaAI is extracting questions and answers from your uploads." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ExtractingPage,
});

function ExtractingPage() {
  const navigate = useNavigate();
  const { extractionStatus, extractionError: errorMessage } = useAssessment();

  useEffect(() => {
    if (extractionStatus === "idle") void navigate({ to: "/" });
    if (extractionStatus === "success") void navigate({ to: "/results" });
  }, [extractionStatus, navigate]);

  if (errorMessage) {
    return (
      <AppShell breadcrumb="Exams">
        <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
          <div role="alert">
            <h1 className="font-display text-2xl font-bold">Extraction failed</h1>
            <p className="mt-2 text-sm text-muted-foreground">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="mt-6 rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground"
          >
            Back to uploads
          </button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell breadcrumb="Exams">
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
        <div className="relative">
          <div className="absolute inset-0 -m-6 animate-ping rounded-full bg-orange-soft" />
          <Sparkles className="relative h-12 w-12 animate-pulse text-orange" />
        </div>
        <h1 className="mt-8 font-display text-2xl font-bold tracking-tight">
          Extracting<span className="animate-pulse">…</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">This may take a while</p>
      </div>
    </AppShell>
  );
}
