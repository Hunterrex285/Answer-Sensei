import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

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

  setQuestions: (questions: Question[]) => void;
  setAnswers: (answers: Answer[]) => void;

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

  const resetAssessment = () => {
    setQuestionPaper(null);
    setAnswerSheet(null);
    setQuestions([]);
    setAnswers([]);
    setSelectedQuestionId(null);
  };

  const value = useMemo(
    () => ({
      questionPaper,
      answerSheet,
      questions,
      answers,
      selectedQuestionId,
      setQuestionPaper,
      setAnswerSheet,
      setQuestions,
      setAnswers,
      setSelectedQuestionId,
      resetAssessment,
    }),
    [
      questionPaper,
      answerSheet,
      questions,
      answers,
      selectedQuestionId,
    ],
  );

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