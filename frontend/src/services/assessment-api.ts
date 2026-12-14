import type { ExtractionResult } from "@/types/assessment";

const API_URL =
  import.meta.env["VITE_API_URL"] ?? "http://localhost:8000";

export async function extractAssessment(
  questionPaper: File,
  answerSheet: File,
  signal: AbortSignal,
): Promise<ExtractionResult> {
  const formData = new FormData();

  formData.append("question_paper", questionPaper);
  formData.append("answer_sheet", answerSheet);

  const startedAt = performance.now();
  console.info("[extraction] Sending POST /api/extraction/");
  const response = await fetch(
    `${API_URL}/api/extraction/`,
    {
      method: "POST",
      body: formData,
      signal,
    },
  );
  console.info("[extraction] HTTP response", {
    status: response.status,
    elapsedMs: Math.round(performance.now() - startedAt),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const detail = error?.detail;
    throw new Error(
      typeof detail === "string"
        ? detail
        : `The server could not extract the documents (HTTP ${response.status}).`,
    );
  }

  return response.json();
}
