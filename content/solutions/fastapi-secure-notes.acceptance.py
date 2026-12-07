import base64, json, time, uuid

import jwt
import main

PW = "correct-horse-battery"


def new_name():
    return "u" + uuid.uuid4().hex[:8]


async def signup(client, username=None, password=PW):
    username = username or new_name()
    r = await client.post("/register", json={"username": username, "password": password})
    return username, r


async def token_for(client, username, password=PW):
    r = await client.post("/login", json={"username": username, "password": password})
    assert r.status_code == 200, "login should answer 200, got " + str(r.status_code)
    return r.json()["access_token"]


def auth(token):
    return {"authorization": "Bearer " + token}


def contains(obj, needle, depth=0):
    """Look for a piece of text anywhere inside the app's dictionaries and lists."""
    if depth > 5:
        return False
    if isinstance(obj, str):
        return needle in obj
    if isinstance(obj, dict):
        return any(contains(k, needle, depth + 1) or contains(v, needle, depth + 1) for k, v in obj.items())
    if isinstance(obj, (list, tuple, set)):
        return any(contains(x, needle, depth + 1) for x in obj)
    return False


def stores():
    return [v for k, v in vars(main).items() if not k.startswith("__") and isinstance(v, (dict, list, tuple, set))]


# ---- R1: registration -------------------------------------------------------------------------

async def test_r1_register_returns_201_and_the_username_but_no_secrets(client):
    u, r = await signup(client)
    assert r.status_code == 201
    assert r.json()["username"] == u
    text = r.text.lower()
    assert "password" not in text and "hash" not in text and "argon2" not in text


async def test_r1_registering_a_taken_username_is_409(client):
    u, _ = await signup(client)
    _, again = await signup(client, u)
    assert again.status_code == 409


async def test_r1_a_short_password_or_username_is_422(client):
    _, short_pw = await signup(client, password="short")
    _, short_name = await signup(client, username="ab")
    assert short_pw.status_code == 422
    assert short_name.status_code == 422


# ---- R2: passwords are hashed -----------------------------------------------------------------

async def test_r2_the_password_is_never_stored_in_plain_text(client):
    secret = "Zq9-unique-" + uuid.uuid4().hex
    _, r = await signup(client, password=secret)
    assert r.status_code == 201, "register first: the check needs a registered user"
    assert not any(contains(s, secret) for s in stores()), "the plain password was found in the app's data"


async def test_r2_the_stored_value_is_an_argon2_hash(client):
    _, r = await signup(client)
    assert r.status_code == 201, "register first: the check needs a registered user"
    assert any(contains(s, "$argon2") for s in stores()), "no argon2 hash was found in the app's data"


# ---- R3: login --------------------------------------------------------------------------------

async def test_r3_login_returns_a_bearer_token(client):
    u, _ = await signup(client)
    r = await client.post("/login", json={"username": u, "password": PW})
    assert r.status_code == 200
    body = r.json()
    assert body["token_type"] == "bearer"
    assert len(body["access_token"].split(".")) == 3


async def test_r3_wrong_password_and_unknown_user_get_the_same_401(client):
    u, _ = await signup(client)
    wrong = await client.post("/login", json={"username": u, "password": "not-the-password"})
    unknown = await client.post("/login", json={"username": new_name(), "password": PW})
    assert wrong.status_code == 401
    assert unknown.status_code == 401
    assert wrong.json() == unknown.json()


# ---- R4: the token ----------------------------------------------------------------------------

async def test_r4_the_token_is_a_signed_jwt_whose_lifetime_comes_from_the_settings(client):
    u, _ = await signup(client)
    tok = await token_for(client, u)
    settings = main.get_settings()
    claims = jwt.decode(tok, settings.secret_key.get_secret_value(), algorithms=["HS256"])
    assert claims["sub"] == u
    assert claims["exp"] - claims["iat"] == settings.token_minutes * 60


# ---- R5: protected routes ---------------------------------------------------------------------

async def test_r5_me_without_a_token_is_401(client):
    r = await client.get("/me")
    assert r.status_code == 401


async def test_r5_me_with_a_token_returns_the_username(client):
    u, _ = await signup(client)
    r = await client.get("/me", headers=auth(await token_for(client, u)))
    assert r.status_code == 200
    assert r.json() == {"username": u}


async def test_r5_a_tampered_token_is_rejected(client):
    u, _ = await signup(client)
    head, payload, sig = (await token_for(client, u)).split(".")
    data = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
    data["sub"] = "someone-else"
    forged = base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")
    r = await client.get("/me", headers=auth(head + "." + forged + "." + sig))
    assert r.status_code == 401


async def test_r5_an_expired_token_is_rejected(client):
    u, _ = await signup(client)
    key = main.get_settings().secret_key.get_secret_value()
    old = jwt.encode({"sub": u, "iat": int(time.time()) - 7200, "exp": int(time.time()) - 3600}, key, algorithm="HS256")
    r = await client.get("/me", headers=auth(old))
    assert r.status_code == 401


# ---- R6: notes belong to their owner ----------------------------------------------------------

async def test_r6_creating_a_note_returns_201_with_its_owner(client):
    u, _ = await signup(client)
    r = await client.post("/notes", json={"title": "Shopping", "body": "milk"}, headers=auth(await token_for(client, u)))
    assert r.status_code == 201
    note = r.json()
    assert note["title"] == "Shopping"
    assert note["owner"] == u


async def test_r6_notes_need_a_token(client):
    r = await client.post("/notes", json={"title": "x"})
    assert r.status_code == 401


async def test_r6_the_list_shows_only_my_notes(client):
    a, _ = await signup(client)
    b, _ = await signup(client)
    ta, tb = await token_for(client, a), await token_for(client, b)
    await client.post("/notes", json={"title": "A's note"}, headers=auth(ta))
    await client.post("/notes", json={"title": "B's note"}, headers=auth(tb))
    titles = [n["title"] for n in (await client.get("/notes", headers=auth(ta))).json()]
    assert titles == ["A's note"]


async def test_r6_someone_elses_note_looks_like_a_missing_one_for_read_and_delete(client):
    a, _ = await signup(client)
    b, _ = await signup(client)
    ta, tb = await token_for(client, a), await token_for(client, b)
    note_id = (await client.post("/notes", json={"title": "private"}, headers=auth(ta))).json()["id"]
    assert (await client.get("/notes/" + str(note_id), headers=auth(tb))).status_code == 404
    assert (await client.delete("/notes/" + str(note_id), headers=auth(tb))).status_code == 404
    assert (await client.get("/notes/" + str(note_id), headers=auth(ta))).status_code == 200


async def test_r6_deleting_my_own_note_is_204_and_then_it_is_gone(client):
    u, _ = await signup(client)
    tok = await token_for(client, u)
    note_id = (await client.post("/notes", json={"title": "temp"}, headers=auth(tok))).json()["id"]
    assert (await client.delete("/notes/" + str(note_id), headers=auth(tok))).status_code == 204
    assert (await client.get("/notes/" + str(note_id), headers=auth(tok))).status_code == 404


# ---- R7: settings -----------------------------------------------------------------------------

def test_r7_the_secret_key_comes_from_settings_and_is_a_secretstr():
    from pydantic import SecretStr
    assert isinstance(main.get_settings().secret_key, SecretStr)


def test_r7_settings_are_created_once_and_reused():
    assert main.get_settings() is main.get_settings()
