# Express Book Review API

## Project Overview

A small Node.js/Express API for browsing a local book catalog and managing user-submitted reviews. It supports
catalog lookup, account registration/login, and authenticated review changes; the catalog and account records are
stored in local JSON files rather than a database.

## Features and Flow

- Read book records and search by ISBN, author, or title.
- Read each book's reviews.
- Register and log in using usernames and passwords; passwords are stored as salted scrypt hashes.
- An Express session tracks the logged-in username. Authenticated users can add/update or delete their own
  review for a book.
- Book and user data are persisted under `src/data/` as JSON.

## Technology Stack

- Node.js (no runtime version is pinned in `package.json`).
- Express `^4.18.2`, Axios `^1.4.0`, and express-session `^1.17.3` from `package.json`.
- Node's built-in `node:test`, `crypto`, and file-system modules.

## Repository Structure

- `src/app.js`: Express middleware and HTTP routes.
- `src/services/bookService.js`: catalog queries and review persistence.
- `src/services/authService.js`: account validation, password hashing, and login checks.
- `src/data/books.json`: checked-in book catalog and initial reviews.
- `src/data/users.json`: runtime user store, created when needed.
- `src/tests/auth.test.js`: account registration and login tests.
- `TESTING_GUIDE.md`: additional manual testing notes.

## Setup and Run

Install a supported Node.js release, then from the repository root:

```sh
npm ci
npm start
```

The API listens on port `5000` by default; set `PORT` to choose another port. Set `SESSION_SECRET` to a
private, stable value before exposing the application. The source includes a development-only fallback secret.
When `NODE_ENV=production`, the session cookie is marked `secure`, so the service must be accessed over HTTPS
through an appropriate proxy or host.

Run the available automated tests with:

```sh
npm test
```

## API and Integrations

The API accepts and returns JSON. Review updates and deletions require a logged-in session; send the session
cookie returned by `/login` on those requests.

| Method | Path | Purpose |
| :--- | :--- | :--- |
| GET | `/` | Health/status response |
| GET | `/books` | List all books |
| GET | `/books/isbn/:isbn` | Find by ISBN |
| GET | `/books/author/:author` | Find by author |
| GET | `/books/title/:title` | Find by title |
| GET | `/books/review/:bookid` | Read a book's reviews |
| POST | `/register` | Register a user |
| POST | `/login` | Start a session |
| GET | `/logout` | End the current session |
| PUT | `/books/review/:bookid` | Add or update the signed-in user's review |
| DELETE | `/books/review/:bookid` | Delete the signed-in user's review |

There is no external API or database integration in the current implementation. Axios is declared as a dependency,
but the checked-in book service reads and writes local files.

## Roadmap and Known Limitations

- JSON files are the persistence layer; there is no database, migration, or multi-instance data store.
- The test suite covers account registration/login behavior only; the HTTP routes and book service have no
  automated tests in the repository.
- A default session secret exists for development and must be replaced using `SESSION_SECRET` for deployment.

## Verification Required

The README previously described a different file layout and included a GitHub repository check unrelated to this
application; those instructions have been removed. No deployment configuration or production hosting details are
provided.
