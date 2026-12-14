import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { extractAssessment } from "@/services/assessment-api";
import type {
  Answer,
  Question,
} from "@/types/assessment";

interface AssessmentContextValue {
  questionPaper: File | null;
  answerSheet: File | null;

  questions: Question[];
  answers: Answer[];

  selectedQuestionId: string | null;

  setQuestionPaper: (file: File | null) => void;
  setAnswerSheet: (file: File | null) => void;

  extractionStatus: "idle" | "pending" | "success" | "error";
  extractionError: string | null;
  startExtraction: () => boolean;

  setSelectedQuestionId: (id: string | null) => void;

  resetAssessment: () => void;
}

const AssessmentContext =
  createContext<AssessmentContextValue | null>(null);

export function AssessmentProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [questionPaper, setQuestionPaper] =
    useState<File | null>(null);

  const [answerSheet, setAnswerSheet] =
    useState<File | null>(null);

  const [questions, setQuestions] =
    useState<Question[]>([]);

  const [answers, setAnswers] =
    useState<Answer[]>([]);

  const [selectedQuestionId, setSelectedQuestionId] =
    useState<string | null>(null);
  const [extractionStatus, setExtractionStatus] =
    useState<AssessmentContextValue["extractionStatus"]>("idle");
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const pending = useRef<AbortController | null>(null);

  const startExtraction = () => {
    if (pending.current || !questionPaper || !answerSheet) return false;

    const controller = new AbortController();
    pending.current = controller;
    const timeout = AbortSignal.timeout(130_000);
    setExtractionStatus("pending");
    setExtractionError(null);
    setSelectedQuestionId(null);
    console.info("[extraction] Upload started");

    void extractAssessment(
      questionPaper,
      answerSheet,
      AbortSignal.any([controller.signal, timeout]),
    ).then((result) => {
      if (controller.signal.aborted) return;
      console.info("[extraction] Results received", {
        questions: result.questions.length,
        answers: result.answers.length,
      });
      setQuestions(result.questions);
      setAnswers(result.answers);
      setExtractionStatus("success");
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      console.error("[extraction] Failed", timeout.aborted ? "timeout" : "request or response error");
      if (timeout.aborted) {
        setExtractionError("The server took too long to respond. Try again.");
      } else if (error instanceof TypeError) {
        setExtractionError("Could not reach the extraction API. Check that the backend is running and try again.");
      } else {
        setExtractionError(error instanceof Error ? error.message : "Extraction failed. Try again.");
      }
      setExtractionStatus("error");
    }).finally(() => {
      if (pending.current === controller) pending.current = null;
    });
    return true;
  };

  const resetAssessment = () => {
    pending.current?.abort();
    pending.current = null;
    setExtractionStatus("idle");
    setExtractionError(null);
    setQuestionPaper(null);
    setAnswerSheet(null);
    setQuestions([]);
    setAnswers([]);
    setSelectedQuestionId(null);
  };

  const value: AssessmentContextValue = {
    questionPaper,
    answerSheet,
    questions,
    answers,
    selectedQuestionId,
    setQuestionPaper,
    setAnswerSheet,
    extractionStatus,
    extractionError,
    startExtraction,
    setSelectedQuestionId,
    resetAssessment,
  };

  return (
    <AssessmentContext.Provider value={value}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const context = useContext(AssessmentContext);

  if (!context) {
    throw new Error(
      "useAssessment must be used inside AssessmentProvider",
    );
  }

  return context;
}
