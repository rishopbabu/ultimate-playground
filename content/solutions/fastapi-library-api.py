from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Library API")


class BookIn(BaseModel):
    title: str = Field(min_length=1)
    author: str
    year: int = Field(ge=0)


class Book(BookIn):
    id: int


BOOKS: dict[int, Book] = {}
NEXT_ID = 1


def pagination(skip: int = 0, limit: int = 10):
    return {"skip": skip, "limit": limit}


def require_key(api_key: str | None = None):
    if api_key != "letmein":
        raise HTTPException(status_code=401, detail="Invalid or missing api key")


@app.get("/books")
def list_books(author: str | None = None, page: dict = Depends(pagination)):
    books = list(BOOKS.values())
    if author:
        books = [b for b in books if b.author == author]
    return books[page["skip"]: page["skip"] + page["limit"]]


@app.post("/books", status_code=201)
def create_book(book: BookIn, _: None = Depends(require_key)):
    global NEXT_ID
    for b in BOOKS.values():
        if b.title == book.title and b.author == book.author:
            raise HTTPException(status_code=409, detail="Already exists")
    stored = Book(id=NEXT_ID, **book.model_dump())
    BOOKS[NEXT_ID] = stored
    NEXT_ID += 1
    return stored


@app.get("/books/{book_id}")
def get_book(book_id: int):
    if book_id not in BOOKS:
        raise HTTPException(status_code=404, detail="Book not found")
    return BOOKS[book_id]


@app.put("/books/{book_id}")
def replace_book(book_id: int, book: BookIn, _: None = Depends(require_key)):
    if book_id not in BOOKS:
        raise HTTPException(status_code=404, detail="Book not found")
    BOOKS[book_id] = Book(id=book_id, **book.model_dump())
    return BOOKS[book_id]


@app.delete("/books/{book_id}", status_code=204)
def delete_book(book_id: int, _: None = Depends(require_key)):
    if book_id not in BOOKS:
        raise HTTPException(status_code=404, detail="Book not found")
    del BOOKS[book_id]
