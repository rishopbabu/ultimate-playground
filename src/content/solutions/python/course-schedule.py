from collections import deque

def canFinish(numCourses, prerequisites):
    need = [0] * numCourses
    after = [[] for _ in range(numCourses)]
    for course, before in prerequisites:
        need[course] += 1
        after[before].append(course)
    ready = deque(i for i, k in enumerate(need) if k == 0)
    done = 0
    while ready:
        c = ready.popleft()
        done += 1
        for nxt in after[c]:
            need[nxt] -= 1
            if need[nxt] == 0:
                ready.append(nxt)
    return done == numCourses
