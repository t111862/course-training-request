# Training Requests, Version 1

Employees ask for training, their manager approves, and the training office makes the final decision.

## Start

You need Node.js 24 or newer. There is nothing to install.

```bash
npm start
```

Open http://localhost:4100.

## Demo accounts

The first start creates sample data. The password for every demo account is `DEMO_PASSWORD` in `seed.js`.

| Email | Role |
| --- | --- |
| employee@example.com | Employee |
| manager@example.com | Manager of the Engineering team |
| admin@example.com | Training office |
| admin2@example.com | Training office |

## Start with real data instead

Delete the `data` folder if you already tried the demo, then create your first training office account:

```bash
ADMIN_NAME="Your name" ADMIN_EMAIL="you@company.com" ADMIN_PASSWORD="at-least-10-characters" npm start
```

Add everyone else on the People page. Add a second training office member too, because nobody can approve their own request.

## Rules

- A request goes to the manager, then to the training office. Without an active manager, the training office decides.
- A person becomes a manager when someone is assigned to them on the People page.
- Requests can be edited until the first decision. A rejection needs a note.
- An approved request can be cancelled before it starts, and marked as completed from its last day.

## Settings

`config.js` holds the name, currency (KWD), port and network address. The footer version comes from `version` in `package.json`.
All data is in `data/training.db`. To back it up, stop the app and copy the `data` folder.

Before other people use it over a network, put it behind HTTPS and set `SECURE_COOKIES=1`.

## Tests

```bash
npm test
```
