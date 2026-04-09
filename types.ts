export interface QuestionData {
  id: number;
  question: string;
  options: string[];
  answer: number; // Index of the correct option (0-3)
  topic?: string;
}

export interface QuizState {
  questions: QuestionData[];
  userAnswers: Record<number, number>; // { [questionId]: optionIndex }
  currentQuestionIndex: number;
  timeRemaining: number; // seconds
  isComplete: boolean;
}

export enum AppStatus {
  IDLE = 'IDLE',
  TOPIC_SELECT = 'TOPIC_SELECT',
  RUNNING = 'RUNNING',
  REVIEW = 'REVIEW',
  FINISHED = 'FINISHED',
  TOPIC_STUDY = 'TOPIC_STUDY'
}