export type Answer = {
    content: string;
    isCorrect: boolean;
}

export type Task = {
    question: string;
    answers: Answer[];
    duration: number;
}