// Small helpers so course content is short to write.
// Every topic: lesson blocks, quiz questions, and a short script for its video.
export const text = (t) => ({type: 'text', text: t});
export const heading = (t) => ({type: 'heading', text: t});
export const code = (c, language = 'cuda') => ({type: 'code', language, code: c});
export const math = (formula, note = '') => ({type: 'math', formula, note});

// options: array of strings; answer: index of the correct option.
export const q = (prompt, options, answer, explanation) =>
  ({prompt, options, answerIndex: answer, explanation});

// video: {points: [...], code?: string, formula?: string}
export const topic = (id, title, summary, lesson, quiz, video) =>
  ({id, title, summary, lesson, quiz, video});

export const module_ = (id, title, description, topics) =>
  ({id, title, description, topics});
