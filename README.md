# Week 3 Todo API

A small Express API with in-memory todos. Data resets when the server restarts.

## Run locally

Install Node.js 18 or newer, then run

```sh
npm install
npm start
```

The server listens on port 3002 by default. Set `PORT` to use another port.
Run `npm test` to check the API.

## Routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | /todos | List all todos |
| GET | /todos/:id | Read one todo |
| GET | /todos/active | List incomplete todos |
| GET | /todos/completed | List completed todos |
| POST | /todos | Create a todo |
| PATCH | /todos/:id | Update a todo |
| DELETE | /todos/:id | Delete a todo |

For POST, send JSON such as `{"task":"Learn Express"}`. The task must be a non-empty string. The optional `completed` field must be a boolean and defaults to false.

For PATCH, send `{"completed":true}` or a new task. Missing todos return 404, invalid input returns 400, and a successful delete returns 204.
