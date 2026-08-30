import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useEffect } from "react";

import { AppShell } from "@/components/app-shell";
import { useAssessment } from "@/context/assessment-context";
import { extractAssessment } from "@/services/assessment-api";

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

  const {
    questionPaper,
    answerSheet,
    setQuestions,
    setAnswers,
  } = useAssessment();

  useEffect(() => {
    if (!questionPaper || !answerSheet) {
      navigate({ to: "/" });
      return;
    }

    const runExtraction = async () => {
      try {
        const result = await extractAssessment(
          questionPaper,
          answerSheet,
        );

        setQuestions(result.questions);
        setAnswers(result.answers);

        navigate({ to: "/results" });
      } catch (error) {
        console.error("Assessment extraction failed:", error);

        // For the first iteration, send the user back.
        // We'll add a proper error state afterwards.
        navigate({ to: "/" });
      }
    };

    runExtraction();
  }, [
    questionPaper,
    answerSheet,
    setQuestions,
    setAnswers,
    navigate,
  ]);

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
