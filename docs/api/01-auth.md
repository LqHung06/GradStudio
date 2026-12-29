# 01 — Auth: sign in, current user, sign out (G2, S2, S4)

> **Owner:** TV1 Lê Quốc Hưng. This file uses the conventions, the error shape and the **User** object defined in [`README.md`](README.md).
> **Seed requirement (PA#4):** Self-contained from a fresh seed (`npm run seed`). The **first** example below must stay a valid sign-in because `tools/contract-check.mjs` reuses it to obtain `{{token:<name>}}`.

| Method | Path | Roles |
|---|---|---|
| POST | `/api/auth/login` | public |
| GET | `/api/auth/me` | signed-in |
| POST | `/api/auth/logout` | signed-in |

## Fresh-seed user fixtures (`npm run seed`)

| id | name | role | e-mail | Can sign in (PA#4 demo) |
|---|---|---|---|---|
| `u-linh` | Linh | customer | `linh@gradstudio.test` | yes, `linh-demo` (`linh`) |
| `u-han` | Lê Ngọc Hân | customer | `han@gradstudio.test` | yes, `han-demo` (`customer2`, PA#3 alias `han`) |
| `u-thao` | Thảo | admin | `thao@gradstudio.test` | yes, `thao-demo` (`thao`) |
| `u-mai` | Mai | staff (make-up) | `mai@gradstudio.test` | yes, `mai-demo` (`mai`) |
| `u-tuan` | Tuấn | staff (photographer/editor) | `tuan@gradstudio.test` | yes, `tuan-demo` (`tuan`) |
| `u-ha` | Hà | staff (photographer/editor) | `ha@gradstudio.test` | yes, `staff3-demo` (`staff3`; PA#4 S4 scope fixture) |
| `u-superadmin` | Superadmin | superadmin | `superadmin@gradstudio.test` | yes, `superadmin-demo` (`superadmin`) |
| `u-khoa` | Trần Minh Khoa | customer | `khoa@gradstudio.test` | no (seeded booking owner only) |
| `u-bao` | Hồ Gia Bảo | customer | `bao@gradstudio.test` | no (seeded booking owner only) |
| `u-anh` | Phạm Hoàng Anh | customer | `anh@gradstudio.test` | no (seeded booking owner only) |

- Passwords in PA#4 PostgreSQL are stored salted-hashed (`crypto.scrypt` in `users.password_hash`), never plaintext.
- Users marked "no" exist only as seeded booking owners; signing in as them, using an unknown e-mail, or sending a wrong password all return the exact same `401 INVALID_CREDENTIALS` answer (`"Email hoặc mật khẩu không đúng"`) so login does not enumerate valid accounts.
- Admin accounts created through `POST /api/admins` (`12-admins.md`) can sign in too while `active` is `true`.

---

## POST /api/auth/login

Signs a user in and returns a token.

- **Roles:** public.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `email` | string | yes | A valid e-mail address, at most 120 characters. Compared without case. Spaces around it are ignored. |
| `password` | string | yes | 1 to 100 characters |

- **200 OK:** `{"token": string, "user": User}`.
  - In **PA#4**, `token` is a signed JWT (`HS256` with `JWT_SECRET` from environment, **`exp <= 24h`**, carrying `sub`, `jti`, `role`) backed by a persistent row in `sessions (jti, user_id, expires_at)`. Any caller-supplied `role` or `id` field in the request body is ignored; authorization on protected routes always reads `role` and `sub` from the verified JWT (`S2`, `S4`). Missing `JWT_SECRET` refuses server startup before listening (`S2`).
- **Errors:**

| Status | `error.code` | When | `error.fields` |
|---|---|---|---|
| 400 | `VALIDATION` | `email` or `password` is missing, empty, too long, or `email` is not an e-mail address | One message per invalid field |
| 401 | `INVALID_CREDENTIALS` | Wrong password, unknown e-mail, or an un-activated story account (uniform response) | `{}` |
| 403 | `FORBIDDEN` | The account is locked (`active: false`). Message: `"Tài khoản đã bị khóa"`. Executable lock → refused sign-in → unlock sequence is in `12-admins.md`. | `{}` |

- This endpoint keeps working when the mock runs in `MOCK_MODE=error`, so the error screens can be reached after signing in.

### Examples

Successful sign-in as the customer Linh. **This example must stay first.**

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "linh-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token": "…", "user": {"id": "u-linh", "name": "Linh", "role": "customer"}}
```

Successful sign-in as the Admin Thảo. Every role signs in through the same endpoint; `user.role` tells the front end which home to open.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "thao@gradstudio.test", "password": "thao-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token": "…", "user": {"id": "u-thao", "name": "Thảo", "role": "admin"}}
```

Wrong password:

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "sai-mat-khau"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "INVALID_CREDENTIALS", "message": "Email hoặc mật khẩu không đúng", "fields": {}, "details": null}}
```

An account that exists but cannot sign in (a customer of a seeded booking):

```http
POST /api/auth/login
Content-Type: application/json

{"email": "khoa@gradstudio.test", "password": "khoa-demo"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "INVALID_CREDENTIALS", "message": "Email hoặc mật khẩu không đúng", "fields": {}, "details": null}}
```

Both fields empty: every invalid field gets its own message.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "", "password": ""}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"email": "Vui lòng nhập email", "password": "Vui lòng nhập mật khẩu"}, "details": null}}
```

Not an e-mail address:

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh-gradstudio", "password": "linh-demo"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"email": "Email không đúng định dạng"}, "details": null}}
```

---

## GET /api/auth/me

Returns the user the token belongs to. The front end calls it when the app opens with a saved token, to know whether the session is still valid and which role it has.

- **Roles:** signed-in.
- **200 OK:** `{"user": User}`.
- **Errors:**

| Status | `error.code` | When |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Missing header, invalid/expired/tampered/`alg:none` JWT, revoked `sessions.jti` (after logout), unknown user, or locked account (`active: false`) |

### Examples

```http
GET /api/auth/me
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"user": {"id": "u-linh", "name": "Linh", "role": "customer"}}
```

```http
GET /api/auth/me
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"user": {"id": "u-han", "name": "Lê Ngọc Hân", "role": "customer"}}
```

```http
GET /api/auth/me
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"user": {"id": "u-tuan", "name": "Tuấn", "role": "staff"}}
```

```http
GET /api/auth/me
Authorization: Bearer {{token:staff3}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"user": {"id": "u-ha", "name": "Hà", "role": "staff"}}
```

No token:

```http
GET /api/auth/me
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Vui lòng đăng nhập để tiếp tục", "fields": {}, "details": null}}
```

A token that matches no user:

```http
GET /api/auth/me
Authorization: Bearer token-u-nobody
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Vui lòng đăng nhập để tiếp tục", "fields": {}, "details": null}}
```

---

## POST /api/auth/logout

Ends the session.

- **Roles:** signed-in.
- **Body:** none.
- **204 No Content:** no body. The front end then clears the user and the token from its auth context and from storage.
- **Errors:**

| Status | `error.code` | When |
|---|---|---|
| 401 | `UNAUTHENTICATED` | No token, a token that matches no user, or a token belonging to a locked account (`active: false`) |

- **PA#4 session revocation:** Express verifies the JWT signature and sets `sessions.revoked_at = NOW()` for that token's `jti` inside PostgreSQL. Any subsequent request presenting that same JWT receives `401 UNAUTHENTICATED` (`S4`). *(In legacy PA#3 mock, tokens were stateless strings.)*

### Examples (placed last so earlier `{{token:linh}}` examples stay valid)

```http
POST /api/auth/logout
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 204 No Content
```

```http
POST /api/auth/logout
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Vui lòng đăng nhập để tiếp tục", "fields": {}, "details": null}}
```

## Changes

Every change to this file, once front-end code uses it, gets a line here: the date, what changed and why.

- 2026-12-29 · PA6 client recovery. When logout is interrupted, other tabs can still hold the same local session. Clear that session across tabs and distinguish local sign-out from confirmed server revocation. API unchanged. (TV1)

- 2026-12-04: PA#4 M2 — make file self-contained from fresh seed (`npm run seed`), document all 7 PA#4 demo accounts (`customer2`/`u-han`, `staff3`/`u-ha` enabled for S4 checks), specify salted `scrypt` password storage, signed `HS256` JWT (`exp <= 24h`, `sub`/`jti`/`role`) backed by PostgreSQL `sessions` revocation on `POST /api/auth/logout`, and uniform `401 INVALID_CREDENTIALS` responses. (TV1)

- 2026-11-19: first version. (TV1)
- 2026-11-20: `u-han` can now sign in (`han-demo`) to accept rescheduling proposal `p-3` for `GS-1023`. (TV1)
- 2026-11-23: document locked-account handling (R01): `POST /api/auth/login` answers `403 FORBIDDEN` (`"Tài khoản đã bị khóa"`) when `active` is `false`; protected endpoints answer `401 UNAUTHENTICATED` for tokens belonging to locked accounts. (TV1)
