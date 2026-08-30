export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AnswerRegion {
  page: number;
  box: BoundingBox;
}

export interface Question {
  id: string;
  label: string;
  text: string;
  order: number;
  page: number;
}

export interface Answer {
  id: string;
  question_label: string | null;
  text: string;
  regions: AnswerRegion[];
}

export interface ExtractionResult {
  questions: Question[];
  answers: Answer[];
}