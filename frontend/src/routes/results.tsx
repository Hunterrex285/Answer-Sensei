import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileText,
} from "lucide-react";
import { useEffect } from "react";

import { AppShell } from "@/components/app-shell";
import { useAssessment } from "@/context/assessment-context";
import { cn } from "@/lib/utils";
import { useObjectUrl } from "@/hooks/use-object-url";

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "Assessment Report — VedaAI" },
      {
        name: "description",
        content:
          "Assessment report with extracted questions, answers and answer-sheet regions.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResultsPage,
});

function ResultsPage() {
  const {
    questions,
    answers,
    answerSheet,
    selectedQuestionId,
    setSelectedQuestionId,
  } = useAssessment();

  const answerSheetUrl = useObjectUrl(answerSheet);

  const activeQuestion =
    questions.find((q) => q.id === selectedQuestionId) ?? null;

  /*
   * For now we only use Gemini's explicit question_label.

   * This is intentionally NOT our final mapping algorithm.
   * Answers with null question_label will remain unmapped
   * until we implement the mapping layer.
   */
  const activeAnswers = activeQuestion
    ? answers.filter(
        (answer) =>
          answer.question_label === activeQuestion.label,
      )
    : [];

  useEffect(() => {
  const firstQuestion = questions[0];

  if (!selectedQuestionId && firstQuestion) {
    setSelectedQuestionId(firstQuestion.id);
  }
}, [
  questions,
  selectedQuestionId,
  setSelectedQuestionId,
]);

  return (
    <AppShell breadcrumb="Exams">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">

          {/* Question list */}
          <section className="min-w-0">
            <div className="mb-5">
              <h1 className="font-display text-lg font-bold tracking-tight sm:text-xl">
                Assessment Report
              </h1>

              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                {questions.length} questions ·{" "}
                {answers.length} extracted answers
              </p>
            </div>

            {questions.length === 0 ? (
              <EmptyState
                title="No questions extracted"
                description="The question paper did not produce any extracted questions."
              />
            ) : (
              <ol className="flex flex-col gap-3">
                {questions.map((question) => {
                  const open =
                    question.id === selectedQuestionId;

                  const mappedAnswers = answers.filter(
                    (answer) =>
                      answer.question_label ===
                      question.label,
                  );

                  return (
                    <li key={question.id}>
                      <div
                        className={cn(
                          "rounded-2xl border bg-card transition-colors",
                          open
                            ? "border-orange shadow-[0_8px_30px_-12px_var(--orange)]"
                            : "border-border",
                        )}
                      >
                        <button
                          onClick={() =>
                            setSelectedQuestionId(
                              open ? null : question.id,
                            )
                          }
                          className="flex w-full items-start gap-3 p-4 text-left"
                        >
                          {/* Question number */}
                          <span
                            className={cn(
                              "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full px-1 text-[10px] font-bold",
                              open
                                ? "bg-orange text-primary-foreground"
                                : "bg-primary text-primary-foreground",
                            )}
                          >
                            {question.label}
                          </span>

                          {/* Question text */}
                          <span className="min-w-0 flex-1 text-sm leading-snug font-medium">
                            {question.text}
                          </span>

                          {/* Mapping status */}
                          <span
                            className={cn(
                              "hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:block",
                              mappedAnswers.length > 0
                                ? "bg-success-soft text-success"
                                : "bg-warning-soft text-warning",
                            )}
                          >
                            {mappedAnswers.length > 0
                              ? "Answered"
                              : "Unmapped"}
                          </span>

                          <ChevronDown
                            className={cn(
                              "mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                              open && "rotate-180",
                            )}
                          />
                        </button>

                        {open && (
                          <div className="mx-4 mb-4 space-y-3">
                            {mappedAnswers.length > 0 ? (
                              mappedAnswers.map((answer) => (
                                <div
                                  key={answer.id}
                                  className="rounded-xl bg-secondary/70 p-4"
                                >
                                  <div className="mb-2 flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-orange" />

                                    <span className="text-xs font-bold tracking-wide text-orange uppercase">
                                      Student Answer
                                    </span>
                                  </div>

                                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                                    {answer.text}
                                  </p>
                                </div>
                              ))
                            ) : (
                              <div className="rounded-xl bg-secondary/70 p-4">
                                <p className="text-sm text-muted-foreground">
                                  No answer has been explicitly
                                  mapped to this question yet.
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Answer sheet */}
          <aside className="min-w-0">
            <div className="lg:sticky lg:top-20">
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">

                {/* Header */}
                <div className="flex items-center justify-between gap-2 bg-primary px-4 py-3 text-primary-foreground">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <FileCheck2 className="h-4 w-4" />
                    Answer Sheet
                  </span>

                  <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-xs font-semibold">
                    {answers.length} answers
                  </span>
                </div>

                {/* Image */}
                <div className="relative max-h-[70vh] overflow-y-auto">
                  {!answerSheetUrl ? (
                    <div className="flex min-h-80 items-center justify-center p-8">
                      <EmptyState
                        title="No answer sheet"
                        description="The uploaded answer sheet is not available."
                      />
                    </div>
                  ) : (
                    <div className="relative">
                      <img
                        src={answerSheetUrl}
                        alt="Student handwritten answer sheet"
                        className="block w-full"
                      />

                      {/* Answer regions */}
                      {activeAnswers.flatMap(
                        (answer) =>
                          answer.regions.map(
                            (region, index) => (
                              <div
                                key={`${answer.id}-${index}`}
                                className="pointer-events-none absolute rounded-md border-2 border-success bg-success/15 transition-all duration-300"
                                style={{
                                  top: `${region.box.y * 100}%`,
                                  left: `${region.box.x * 100}%`,
                                  width: `${region.box.width * 100}%`,
                                  height: `${region.box.height * 100}%`,
                                }}
                              >
                                <span className="absolute -top-3 -left-3 grid h-6 w-6 place-items-center rounded-full bg-success text-[10px] font-bold text-success-foreground shadow">
                                  {activeQuestion?.label}
                                </span>
                              </div>
                            ),
                          ),
                      )}
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />

                {activeQuestion
                  ? activeAnswers.length > 0
                    ? "Selected answer region highlighted on the sheet."
                    : "No explicitly mapped answer region found."
                  : "Select a question to locate its answer."}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center">
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  );
}