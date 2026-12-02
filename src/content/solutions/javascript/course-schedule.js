function canFinish(numCourses, prerequisites) {
  const need = new Array(numCourses).fill(0);
  const after = Array.from({ length: numCourses }, () => []);
  for (const [course, before] of prerequisites) { need[course]++; after[before].push(course); }
  const ready = [];
  need.forEach((k, i) => { if (k === 0) ready.push(i); });
  let done = 0;
  for (let h = 0; h < ready.length; h++) {
    done++;
    for (const nxt of after[ready[h]]) if (--need[nxt] === 0) ready.push(nxt);
  }
  return done === numCourses;
}
