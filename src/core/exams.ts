// Level exams (PLAN §10.0): a mixed quiz drawn from the level's lessons, plus three timed problems.
// Only levels that have enough lessons (≥3, enforced by the content linter) get an exam.
export const EXAMS: Record<string, { title: string; minutes: number; problems: string[] }> = {
  D1: { title: 'D1 Basics exam', minutes: 40, problems: ['valid-anagram', 'binary-search', 'majority-element'] },
  D2: { title: 'D2 Core exam', minutes: 60, problems: ['reverse-linked-list', 'validate-bst', 'longest-substring-no-repeat'] },
  D3: { title: 'D3 Intermediate exam', minutes: 75, problems: ['number-of-islands', 'longest-increasing-subsequence', 'course-schedule'] },
  D4: { title: 'D4 Advanced exam', minutes: 90, problems: ['count-smaller-after-self', 'network-delay-time', 'shortest-palindrome'] },
  D5: { title: 'D5 Expert exam', minutes: 120, problems: ['minimum-window-substring', 'regular-expression-matching', 'russian-doll-envelopes'] },
};
