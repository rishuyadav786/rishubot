# Rishubot

A premium, ChatGPT/Claude-style AI chatbot frontend built with **Angular 21** (standalone
components, signals, zoneless change detection). Everything works today against a built-in mock
AI engine — no backend required — and the whole app is structured so a real LLM backend can be
dropped in later without touching any component.

## Stack

- Angular 21 (standalone + signals, new esbuild application builder, CSR-only — no SSR)
- Tailwind CSS v4
- `@angular/cdk` (overlay/popovers, focus trapping, a11y)
- `@lucide/angular` for icons
- `marked` + `dompurify` for sanitized Markdown rendering
- `prismjs` for code syntax highlighting
- `katex` for math rendering
- `mermaid` for diagrams
- `ng-apexcharts` / `apexcharts` for charts

## Getting started

```bash
npm install
npm start      # ng serve, http://localhost:4200
```

A real backend now lives in [`server/`](server/) and talks to the actual Claude API — see
[`server/README.md`](server/README.md) for setup (it takes two minutes: `npm install`, add your
Anthropic API key to `.env`, `npm run dev`). `environment.development.ts` already points at it
(`useMockApi: false`, `apiBaseUrl: http://localhost:8000/api`); if that server isn't running the
app will show a friendly in-chat error rather than crashing.

The Amplify deployment serves only the static frontend, so production currently uses the built-in
mock engine until the backend is deployed separately and `src/environments/environment.ts` is
configured with its reachable URL. Never put an LLM API key in the frontend.

To go back to the zero-backend mock engine (every chat/upload/voice interaction simulated, no
server needed), flip `useMockApi` back to `true` in `src/environments/environment.development.ts`.

```bash
npm run build  # production build -> dist/
npm test       # vitest unit tests
```

## Project layout

```
src/app/
  core/
    models/        TypeScript types: Conversation, ChatMessage, ResponseBlock union, AiModel, User
    stores/         Signal-based state: ChatStore, SettingsStore
    api/            Backend-ready service layer: ChatService, AgentService, UploadService, ApiClientService
    mock/           MockAgentService + modular per-topic mock response generators
    voice/          VoiceService (SpeechRecognition / SpeechSynthesis wrapper)
    utils/          markdown rendering, file validation, id generation
  components/
    layout/         app-shell, sidebar, topbar
    chat/           message-list, message-bubble, chat-input, typing-indicator, suggested-prompts
    responses/      response-renderer + one component per block type (markdown/code/math/diagram/chart/image/steps/table)
    attachments/    attachment-menu, file-preview, camera-capture
    voice/          voice-recorder, voice-conversation-modal
    shared/         icon, modal, popover, toast, confirm-dialog, toggle
  pages/            chat-page, explore-page, settings-page
```

## Connecting a real LLM backend

A working backend already exists in [`server/`](server/) (Node.js/Express, calls the real Claude
API) — see its README for setup. The rest of this section explains *how* the wiring works, in
case you want to point at a different backend instead.

Everything funnels through three services in `src/app/core/api/`. Flip the switch in
`src/environments/environment.ts` (production) / `environment.development.ts` (dev):

```ts
export const environment = {
  production: false,
  useMockApi: false, // <- flip this
  apiBaseUrl: 'http://localhost:8000/api', // or wherever your backend runs
};
```

With `useMockApi: false`:

- **`AgentService.streamMessage()`** calls `ApiClientService.streamPost('/chat/stream', ...)`,
  which reads the response body as a `ReadableStream` and feeds raw chunks to a callback. It
  expects newline-delimited JSON chunks shaped like `{ "blocks": ResponseBlock[] }` — adjust the
  parsing in `agent.service.ts` to match your backend's actual streaming protocol (SSE, NDJSON,
  websockets, whatever you use).
- **`ChatService`** switches its conversation/message CRUD methods (`getConversations`,
  `createConversation`, `updateConversation`, `deleteConversation`) from `localStorage` to real
  `HttpClient` calls against `/conversations`.
- **`UploadService`** switches from a simulated progress timer to a real `FormData` POST to
  `/uploads` with upload-progress events.
- **`AgentService.getAvailableModels()`** calls `GET /models` instead of returning the placeholder
  catalogue in `core/models/agent.model.ts`.

No component, page, or store needs to change — they only ever call these three services.

**Never put a real LLM API key in this repo.** `apiBaseUrl` should point at *your own backend*,
which holds the actual provider credentials server-side and proxies the request. The frontend
should never hold a provider API key.

### Response block contract

The real backend's job is to produce the same `ResponseBlock[]` shape the mock engine does (see
`src/app/core/models/message.model.ts`): a discriminated union of `text | code | math | diagram |
chart | image | steps | table`. Send whichever mix of blocks fits the answer — the response
renderer dispatches each one to its own component automatically.

## What's mocked vs. real right now

With `server/` running and `useMockApi: false` (the current default):

- **Chat responses** — real, streamed from Claude (see `server/src/claude.js`). Each placeholder
  model in the model-select dropdown maps to a real Claude model + effort level.
- **Conversations/messages** — persisted server-side (`server/data/db.json`), fetched over HTTP.
- **File attachments** — upload UI, validation, and preview are fully functional and the file is
  saved server-side, but it is **not** sent to Claude yet (still labeled "not analyzed by AI" — see
  `server/README.md` → "What's not wired up yet").
- **Camera capture** — real `getUserMedia`, no mocking.
- **Voice input/output** — real browser `SpeechRecognition` / `SpeechSynthesis` APIs; shows an
  explicit unsupported-browser state rather than faking a transcript where the API isn't available.
- **Settings, theme** — persisted to `localStorage` (client-only by design, not conversation data).

Flip `useMockApi` back to `true` to go back to the fully offline mock engine (`MockAgentService`),
which routes prompts by keyword to modular generators (code / math / diagram / chart / steps /
image / plain text) and streams word-by-word with no backend at all.

## Additional Angular CLI resources

For Angular CLI command references, see the
[Angular CLI Overview and Command Reference](https://angular.dev/tools/cli).
