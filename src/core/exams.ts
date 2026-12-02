// Level exams (PLAN §10.0): a mixed quiz drawn from the level's lessons, plus three timed problems.
// Only levels that have enough lessons get an exam; add D2 here once it has lessons.
export const EXAMS: Record<string, { title: string; minutes: number; problems: string[] }> = {
  D1: { title: 'D1 Basics exam', minutes: 40, problems: ['valid-anagram', 'binary-search', 'majority-element'] },
  D3: { title: 'D3 Intermediate exam', minutes: 75, problems: ['number-of-islands', 'longest-increasing-subsequence', 'course-schedule'] },
};
