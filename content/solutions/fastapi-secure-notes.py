import micropip, os
await micropip.install(["pyjwt", "argon2-cffi", "pydantic-settings"])

import time
from functools import lru_cache

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

# On a real server this comes from outside the code. Set here only so the page has a value to read.
os.environ.setdefault("NOTES_SECRET_KEY", "dev-only-secret-change-me-0123456789abcdef")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="NOTES_", env_file=".env", extra="ignore")
    secret_key: SecretStr
    token_minutes: int = Field(default=15, ge=1, le=1440)


@lru_cache
def get_settings() -> Settings:
    return Settings()


app = FastAPI(title="Secure Notes")
ph = PasswordHasher(time_cost=1, memory_cost=8192, parallelism=1)  # weak demo settings, browser only
USERS = {}   # username -> argon2 hash
NOTES = {}   # id -> note
NEXT_ID = 1
bearer = HTTPBearer()


class Credentials(BaseModel):
    username: str = Field(min_length=3)
    password: str = Field(min_length=8)


class Login(BaseModel):
    username: str
    password: str


class NoteIn(BaseModel):
    title: str = Field(min_length=1)
    body: str = ""


@app.post("/register", status_code=201)
def register(c: Credentials):
    if c.username in USERS:
        raise HTTPException(status_code=409, detail="Username taken")
    USERS[c.username] = ph.hash(c.password)
    return {"username": c.username}


@app.post("/login")
def login(c: Login, settings: Settings = Depends(get_settings)):
    stored = USERS.get(c.username)
    try:
        if stored is None:
            raise VerifyMismatchError()
        ph.verify(stored, c.password)
    except VerifyMismatchError:
        raise HTTPException(status_code=401, detail="Wrong username or password")
    now = int(time.time())
    claims = {"sub": c.username, "iat": now, "exp": now + settings.token_minutes * 60}
    token = jwt.encode(claims, settings.secret_key.get_secret_value(), algorithm="HS256")
    return {"access_token": token, "token_type": "bearer"}


def current_user(creds: HTTPAuthorizationCredentials = Depends(bearer), settings: Settings = Depends(get_settings)) -> str:
    try:
        claims = jwt.decode(creds.credentials, settings.secret_key.get_secret_value(), algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired token", headers={"WWW-Authenticate": "Bearer"})
    return claims["sub"]


@app.get("/me")
def me(user: str = Depends(current_user)):
    return {"username": user}


@app.post("/notes", status_code=201)
def create_note(note: NoteIn, user: str = Depends(current_user)):
    global NEXT_ID
    item = {"id": NEXT_ID, "title": note.title, "body": note.body, "owner": user}
    NOTES[NEXT_ID] = item
    NEXT_ID += 1
    return item


@app.get("/notes")
def list_notes(user: str = Depends(current_user)):
    return [n for n in NOTES.values() if n["owner"] == user]


def own_note(note_id: int, user: str) -> dict:
    note = NOTES.get(note_id)
    if note is None or note["owner"] != user:  # someone else's note looks exactly like a missing one
        raise HTTPException(status_code=404, detail="Note not found")
    return note


@app.get("/notes/{note_id}")
def read_note(note_id: int, user: str = Depends(current_user)):
    return own_note(note_id, user)


@app.delete("/notes/{note_id}", status_code=204)
def delete_note(note_id: int, user: str = Depends(current_user)):
    own_note(note_id, user)
    del NOTES[note_id]
