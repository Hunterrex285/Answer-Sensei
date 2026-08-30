export type QuestionResult = {
  id: number;
  question: string;
  score: number;
  maxScore: number;
  feedback: string;
  /** highlight region on the answer sheet scan, in % of image box */
  region: { top: number; left: number; width: number; height: number };
};

export const examMeta = {
  student: "Aarav Sharma",
  exam: "Science · Unit 4 Assessment",
  batch: "Batch A · Class 10",
  totalScore: 31,
  totalMax: 40,
  confidence: 96,
};

export const questions: QuestionResult[] = [
  {
    id: 1,
    question:
      "What is photosynthesis? Write the balanced chemical equation for the process.",
    score: 3,
    maxScore: 3,
    feedback:
      "Excellent answer. Definition is precise and the equation is correctly balanced with light and chlorophyll noted. The labelled diagram adds full credit.",
    region: { top: 5, left: 4, width: 92, height: 56 },
  },
  {
    id: 2,
    question:
      "Describe the two stages of photosynthesis. Where does each stage occur in the chloroplast?",
    score: 3,
    maxScore: 3,
    feedback:
      "Both stages are correctly identified — light reaction in the thylakoid and dark reaction in the stroma. Key inputs and outputs are stated clearly.",
    region: { top: 68, left: 4, width: 92, height: 28 },
  },
  {
    id: 3,
    question:
      "Explain why the rate of photosynthesis declines in very hot, dry conditions even when light is abundant.",
    score: 1.5,
    maxScore: 3,
    feedback:
      "Mentions stomatal closure but misses the link between reduced CO₂ intake and the Calvin cycle. Photorespiration is not discussed.",
    region: { top: 30, left: 4, width: 92, height: 26 },
  },
  {
    id: 4,
    question:
      "Draw a labelled diagram of a chloroplast and mark the sites of the light and dark reactions.",
    score: 2,
    maxScore: 3,
    feedback:
      "Diagram is mostly accurate. Thylakoid stacks are labelled but the stroma is not marked, and the dark reaction site is missing.",
    region: { top: 70, left: 4, width: 92, height: 24 },
  },
  {
    id: 5,
    question:
      "State two differences between photosynthesis and respiration, with one example each.",
    score: 3,
    maxScore: 3,
    feedback:
      "Both differences are correct and the examples are appropriate. Direction of gas exchange is clearly contrasted.",
    region: { top: 8, left: 4, width: 92, height: 18 },
  },
  {
    id: 6,
    question:
      "How does variegated leaves experiment demonstrate that chlorophyll is necessary for photosynthesis?",
    score: 2.5,
    maxScore: 3,
    feedback:
      "The starch test procedure is described well, but the control condition (destarching the plant) is not mentioned.",
    region: { top: 30, left: 4, width: 92, height: 26 },
  },
  {
    id: 7,
    question:
      "Define photolysis of water. In which stage of photosynthesis does it occur?",
    score: 2,
    maxScore: 2,
    feedback:
      "Correct definition and correct stage (light reaction). Full marks awarded.",
    region: { top: 70, left: 4, width: 92, height: 24 },
  },
  {
    id: 8,
    question:
      "If a plant is kept in CO₂-free air with plenty of light, what happens to the rate of photosynthesis? Justify.",
    score: 1,
    maxScore: 3,
    feedback:
      "Correctly states the rate drops to zero, but justification does not reference CO₂ as a raw material of the Calvin cycle.",
    region: { top: 8, left: 4, width: 92, height: 18 },
  },
  {
    id: 9,
    question:
      "List the factors that affect the rate of photosynthesis and explain any two.",
    score: 3.5,
    maxScore: 4,
    feedback:
      "All four factors listed. Light intensity and CO₂ concentration are explained well; temperature explanation is incomplete.",
    region: { top: 30, left: 4, width: 92, height: 26 },
  },
  {
    id: 10,
    question:
      "Why is photosynthesis considered the foundation of almost all food chains on Earth?",
    score: 3,
    maxScore: 4,
    feedback:
      "Energy capture argument is solid. Could be improved by linking to oxygen production and atmospheric balance.",
    region: { top: 70, left: 4, width: 92, height: 24 },
  },
  {
    id: 11,
    question: "Suggest one reason why desert plants open their stomata at night.",
    score: 2.5,
    maxScore: 3,
    feedback:
      "CAM pathway reasoning is mostly correct; water conservation link is stated but CO₂ storage as malic acid is missing.",
    region: { top: 8, left: 4, width: 92, height: 18 },
  },
  {
    id: 12,
    question:
      "A pondweed releases more bubbles in bright light than in dim light. Name the gas and explain the observation.",
    score: 4,
    maxScore: 4,
    feedback:
      "Oxygen correctly identified with a clear link between light intensity and photosynthetic rate. Full marks.",
    region: { top: 30, left: 4, width: 92, height: 26 },
  },
];
