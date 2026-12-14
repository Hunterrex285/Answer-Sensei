import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileText,
} from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { PdfAnswerSheet } from "@/components/pdf-answer-sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  const [tab, setTab] = useState("questions");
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
  const questionLabels = new Set(questions.map((question) => question.label));
  const unresolvedAnswers = answers.filter(
    (answer) => answer.question_label === null || !questionLabels.has(answer.question_label),
  );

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

  const isPdf = answerSheet?.type === "application/pdf" || /\.pdf$/i.test(answerSheet?.name ?? "");
  const regionPages = [...new Set(
    activeAnswers.flatMap((answer) => answer.regions.map((region) => region.page))
      .filter((page) => Number.isInteger(page) && page > 0),
  )].sort((a, b) => a - b);
  const firstRegionPage = regionPages[0] ?? 1;

  const renderHighlights = (page: number) => activeAnswers.flatMap((answer) =>
    answer.regions.map((region, index) => region.page === page && (
      <div
        key={`${answer.id}-${index}`}
        className="pointer-events-none absolute rounded-md border-2 border-success bg-success/15"
        style={{
          top: `${region.box.y * 100}%`,
          left: `${region.box.x * 100}%`,
          width: `${region.box.width * 100}%`,
          height: `${region.box.height * 100}%`,
        }}
      />
    )),
  );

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
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label="Assessment report">
            <TabsTrigger value="questions">Questions</TabsTrigger>
            <TabsTrigger value="answer-sheet">{isPdf ? "Answer PDF" : "Answer sheet"}</TabsTrigger>
          </TabsList>
          <TabsContent value="questions" className="min-w-0">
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
                          onClick={() => {
                            setSelectedQuestionId(question.id);
                            setTab("answer-sheet");
                          }}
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

            {unresolvedAnswers.length > 0 && (
              <section className="mt-6 rounded-2xl border bg-card p-4">
                <h2 className="text-sm font-semibold">Unresolved labels</h2>
                <ul className="mt-2 divide-y text-sm">
                  {unresolvedAnswers.map((answer) => (
                    <li key={answer.id} className="flex justify-between gap-3 py-2">
                      <span>{answer.question_label ?? "No label detected"}</span>
                      <span className="text-muted-foreground">
                        {answer.regions.length} {answer.regions.length === 1 ? "region" : "regions"}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </TabsContent>

          <TabsContent value="answer-sheet" className="min-w-0">
            <div className="mx-auto max-w-3xl">
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                <div className="flex items-center gap-2 bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">
                  <FileCheck2 className="h-4 w-4" />
                  {activeQuestion ? `Answer sheet · ${activeQuestion.label}` : "Answer sheet"}
                </div>
                {answerSheet && isPdf ? (
                  <PdfAnswerSheet
                    key={selectedQuestionId}
                    file={answerSheet}
                    initialPage={firstRegionPage}
                    renderHighlights={renderHighlights}
                  />
                ) : answerSheetUrl ? (
                  <div className="max-h-[70vh] overflow-auto">
                    <div className="relative">
                      <img src={answerSheetUrl} alt="Student answer sheet" className="block w-full" />
                      {renderHighlights(1)}
                    </div>
                  </div>
                ) : (
                  <EmptyState
                    title="No answer sheet"
                    description="The uploaded answer sheet is not available."
                  />
                )}
              </div>

              <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />

                {activeQuestion
                  ? regionPages.length > 0
                    ? `Highlighted on ${regionPages.length === 1 ? "page" : "pages"} ${regionPages.join(", ")}.`
                    : "No explicitly mapped answer region found."
                  : "Select a question to locate its answer."}
              </p>
            </div>
          </TabsContent>
        </Tabs>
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
