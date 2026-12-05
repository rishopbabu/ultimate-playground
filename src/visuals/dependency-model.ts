// What runs, in what order, when a route has dependencies? Orders were captured from real FastAPI (dependency-fixtures.json).
export interface DepScenario { id: string; label: string; situation: string; note: string }
export const DEP_CODE = `def pagination(skip: int = 0, limit: int = 10):
    return {"skip": skip, "limit": limit}

def current_user(token: str | None = None):
    if token != "secret":
        raise HTTPException(401, "Bad token")
    return "ana"

def get_db():
    print("open db")
    try:
        yield "conn"
    finally:
        print("close db")

def admin(user = Depends(current_user)):
    return user

@app.get("/items")
def items(page = Depends(pagination), db = Depends(get_db)): ...

@app.get("/me")
def me(user = Depends(current_user)): ...

@app.get("/admin")
def adm(a = Depends(admin), user = Depends(current_user)): ...`;

export const DEP_SCENARIOS: DepScenario[] = [
  { id: 'items', label: 'GET /items', situation: 'Two dependencies: pagination and a database with cleanup.', note: 'The cleanup after yield runs after the handler, even though the handler already produced the answer.' },
  { id: 'items-bad', label: 'GET /items with skip=x', situation: 'pagination cannot read skip as an integer.', note: 'The handler never runs. Notice that the database dependency still opened and closed.' },
  { id: 'me-no-token', label: 'GET /me with no token', situation: 'current_user raises HTTPException(401).', note: 'The error stops everything: the handler never runs.' },
  { id: 'me-ok', label: 'GET /me with the right token', situation: 'current_user passes and returns "ana".', note: 'The handler receives the dependency\'s return value.' },
  { id: 'admin-ok', label: 'GET /admin with the right token', situation: 'admin depends on current_user, and the route asks for current_user too.', note: 'current_user ran once, not twice: FastAPI reuses a dependency\'s result within one request.' },
  { id: 'admin-no-token', label: 'GET /admin with no token', situation: 'The sub-dependency fails.', note: 'admin never ran, because the dependency it needs raised first.' },
];

export type StepKind = 'dependency' | 'handler' | 'cleanup';
export const stepKind = (call: string): StepKind => (call === 'handler' ? 'handler' : call.startsWith('close') ? 'cleanup' : 'dependency');
