# Assignment 2 - Expenses API

- **Student** Kinayatov Nauryzbay
- **Group** SE-2536
- **Last digit of student ID** 9
- **Variant** 9 (Expenses)

## Run locally

Use Node.js 22 LTS or newer with npm. Run these commands in the project folder.

```powershell
npm install
npm start
```

The default address is `http://localhost:3000`. Set `PORT` before starting the server to use another port. For development, stop the running server with Ctrl+C and use `npm run dev` to restart it automatically when you edit the code.

## Endpoints

| Method | Path | Result |
| --- | --- | --- |
| GET | `/` | 200 with student and API information |
| GET | `/api/expenses` | 200 with the list of expenses |
| GET | `/api/expenses?category=Food` | 200 with expenses in the given category |
| GET | `/api/expenses/:id` | 200 with one expense |
| POST | `/api/expenses` | 201 with the new expense and a `Location` header |
| PUT | `/api/expenses/:id` | 200 with the replaced expense |
| PATCH | `/api/expenses/:id` | 200 with the updated expense |
| DELETE | `/api/expenses/:id` | 204 with an empty body |

The category filter matches the full category name and ignores letter case. List responses have `count` and `data`. Single records and the API info are wrapped in `data`. Errors are wrapped in `error`. An unsupported method on a known route returns 405 and an `Allow` header. Every response has an `X-Request-Id` header.

## Expense fields

| Field | Rule |
| --- | --- |
| `description` | Required string |
| `amount` | Required number greater than zero |
| `category` | Required string |
| `date` | Optional calendar date in `YYYY-MM-DD` format |

The server generates `id`, `createdAt`, and `updatedAt`. PUT needs all required fields and removes the date if it is omitted. PATCH changes only the fields sent. Both update methods keep the ID and creation time.

## Architecture

The request ID and logger middleware run first, and Express then parses JSON. The router matches the method and path and runs validation middleware for POST, PUT, and PATCH. The controller calls the model, which applies expense rules and accesses `data/expenses.json` using `fs/promises`. The controller sends the JSON response, and the logger records the final status when the response finishes. If a handler throws an error, Express sends it to the centralized error handler.

## What Express replaced

- `app.listen()` starts the HTTP server without a separate call to `http.createServer()`.
- `express.Router()` matches methods and paths instead of the manual checks in Assignment 1.
- `req.params` supplies the decoded record ID and `req.query` supplies the filter.
- `express.json()` reads and parses the request body.
- `res.status()`, `res.set()`, and `res.json()` handle status codes, headers, and JSON responses.
- Express 5 forwards rejected controller promises to the error handler.

## Postman

Start the server and choose **Import** in Postman. Select `postman/assignment2.postman_collection.json`. Run the collection in order. **Create Expense** saves `expenseId` for the next item requests. **Delete Expense** removes the demo record. Set the collection variable `baseUrl` if you changed the port.

## AI usage

I used OpenAI Codex to interpret the requirements, adapt my Assignment 1 code to Express, prepare the README and Postman collection, and run local verification.
