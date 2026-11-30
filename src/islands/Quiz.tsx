import { useState } from 'react';
import QuizCard, { type Question } from '../components/QuizCard';
import { useProgress } from '../core/useProgress';

// Scores first attempts only; bestScore (0–1) persists under the quiz's lesson ID.
export default function Quiz({ id, questions }: { id: string; questions: Question[] }) {
  const [first, setFirst] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useProgress(`quiz:${id}`);
  const answer = (qid: string) => (correct: boolean) => {
    if (qid in first) return;
    const next = { ...first, [qid]: correct };
    setFirst(next);
    if (Object.keys(next).length === questions.length) {
      const score = Object.values(next).filter(Boolean).length / questions.length;
      setProgress({ status: score >= 0.8 ? 'done' : 'in-progress', bestScore: Math.max(score, progress.bestScore ?? 0) });
    }
  };
  const answered = Object.keys(first).length;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted" aria-live="polite">
        {answered}/{questions.length} answered{progress.bestScore !== undefined && ` · best ${Math.round(progress.bestScore * 100)}%`}
        {answered === questions.length && ` · this attempt ${Object.values(first).filter(Boolean).length}/${questions.length}`}
      </p>
      {questions.map((q) => <QuizCard key={q.id} q={q} onAnswer={answer(q.id)} />)}
    </div>
  );
}
