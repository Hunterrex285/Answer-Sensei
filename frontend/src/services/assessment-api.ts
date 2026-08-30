import type { ExtractionResult } from "@/types/assessment";

const API_URL =
  import.meta.env["VITE_API_URL"] ?? "http://localhost:8000";

export async function extractAssessment(
  questionPaper: File,
  answerSheet: File,
): Promise<ExtractionResult> {
  const formData = new FormData();

  formData.append("question_paper", questionPaper);
  formData.append("answer_sheet", answerSheet);

  const response = await fetch(
    `${API_URL}/api/extraction/`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    const message = await response.text();

    throw new Error(
      `Extraction failed (${response.status}): ${message}`,
    );
  }

  return response.json();
}