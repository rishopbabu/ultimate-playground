// What status code should an API answer with, and what does FastAPI really send? Each scenario's reply was captured from real FastAPI (status-fixtures.json).
export type Family = '2xx' | '4xx' | '5xx';
export interface Scenario { id: string; situation: string; status: number; code: string; blame: 'nobody' | 'client' | 'server'; meaning: string }

export const SCENARIOS: Scenario[] = [
  { id: 'ok', situation: 'The client asks for a book that exists.', status: 200, code: 'return {"id": 1, "title": "Dune"}', blame: 'nobody', meaning: 'OK: the default for a successful GET.' },
  { id: 'created', situation: 'The client adds a new book.', status: 201, code: '@app.post("/books", status_code=201)', blame: 'nobody', meaning: 'Created: something new now exists.' },
  { id: 'no-content', situation: 'The client deletes a book; there is nothing to send back.', status: 204, code: '@app.delete("/books/{book_id}", status_code=204)', blame: 'nobody', meaning: 'No Content: success with an empty body.' },
  { id: 'bad-path', situation: 'The client asks for /books/abc but the id must be an integer.', status: 422, code: 'def get_book(book_id: int): ...   # FastAPI answers for you', blame: 'client', meaning: 'Unprocessable: the request was understood but its data is invalid.' },
  { id: 'unauthorized', situation: 'The client calls a protected route with no token.', status: 401, code: 'raise HTTPException(401, detail=..., headers={"WWW-Authenticate": "Bearer"})', blame: 'client', meaning: 'Unauthorized: prove who you are first.' },
  { id: 'not-found', situation: 'The client asks for a book that does not exist.', status: 404, code: 'raise HTTPException(status_code=404, detail="Book not found")', blame: 'client', meaning: 'Not Found: the thing asked for is not there.' },
  { id: 'unknown-route', situation: 'The client calls a URL your app never defined.', status: 404, code: '# nothing to write: FastAPI answers for you', blame: 'client', meaning: 'Not Found: no route matches.' },
  { id: 'wrong-method', situation: 'The client sends PUT to a URL that only supports GET and DELETE.', status: 405, code: '# nothing to write: FastAPI answers for you', blame: 'client', meaning: 'Method Not Allowed: the URL exists, the verb does not.' },
  { id: 'conflict', situation: 'The client adds a book whose title already exists.', status: 409, code: 'raise HTTPException(status_code=409, detail="Already exists")', blame: 'client', meaning: 'Conflict: the request clashes with the current state.' },
  { id: 'custom-handler', situation: 'Your own exception type should always give the same reply.', status: 418, code: '@app.exception_handler(Teapot)\ndef h(request, exc): return JSONResponse(status_code=418, content={"error": "teapot"})', blame: 'client', meaning: 'A handler turns any exception into the reply you choose.' },
  { id: 'crash', situation: 'Your code has a bug (for example, 1 / 0).', status: 500, code: 'def crash(): return 1 / 0   # uncaught exception', blame: 'server', meaning: 'Internal Server Error: not the client\'s fault; the client sees no details.' },
];

export const familyOf = (status: number): Family => (status >= 500 ? '5xx' : status >= 400 ? '4xx' : '2xx');
export const familyText: Record<Family, string> = { '2xx': 'Success', '4xx': 'The client made a mistake: fix the request', '5xx': 'The server failed: not the client\'s fault' };
