# SnugHub

SnugHub is a full-stack property-listing application for discovering and sharing welcoming places to stay.

## Features

- Account registration, login, logout, and server-side ownership controls
- Create, browse, search, edit, and delete listings
- Cloudinary image uploads with a 5 MB upload limit
- Reviews with validated ratings and author-only deletion
- Responsive EJS interface, flash feedback, and friendly error pages

## Tech stack

Node.js, Express, MongoDB, Mongoose, EJS, Passport, Cloudinary, Multer, Joi, and Bootstrap.

## Setup

Create `.env` in the project root:

```text
MONGO_URL=mongodb://127.0.0.1:27017/snughub
SESSION_SECRET=replace-with-a-long-random-string
CLOUD_NAME=
CLOUD_API_KEY=
CLOUD_API_SECRET=
```

For MongoDB Atlas, use the exact connection URI from Atlas as `MONGO_URL`. Do not commit `.env`.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:8080/listings`.

## Structure

- `models/` — Mongoose data models
- `controllers/` and `routes/` — MVC request handling
- `views/` — EJS templates and partials
- `public/` — CSS and browser JavaScript

## Future improvements

Map/geocoding can be added once a map provider token and location coordinates are available.
