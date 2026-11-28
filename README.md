# RoadRescue Chennai — Simplified Angular 22 Frontend

Clean, beginner-friendly Angular 22 standalone application matching the RoadRescue Chennai Stitch visual identity (`Plus Jakarta Sans`, deep navy `#0d1c2e` / `#131b2e`, emergency orange `#a73a00` / `#fd651e`, soft blue-white canvas `#f8f9ff`).

## Prerequisites
- **Node.js 20 LTS or 22 LTS** and **npm**
- **Angular CLI 22** (`npm install -g @angular/cli@22` or run via `npx ng serve`)

## Run Locally
```bash
cd roadrescue-chennai-app
npm install
npm start
```
Then open `http://localhost:4200`.

## Demo Mode vs. Spring Boot Backend
Currently `src/environments/environment.ts` sets `useSampleData: true` so every screen works immediately with clearly labelled sample Chennai data persisted in `localStorage`.
Each Angular service under `src/app/core/services/` already injects `HttpClient` and defines the planned Spring Boot REST endpoints under `http://localhost:8080/api/v1`.
