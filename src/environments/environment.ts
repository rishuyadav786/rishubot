/**
 * Production environment.
 *
 * `useMockApi: false` here is what flips the app from the built-in mock AI
 * engine over to a real backend. Point `apiBaseUrl` at your backend — it
 * must proxy the actual LLM call server-side. Never put a real LLM API key
 * in this file or any other frontend file; it would ship to every browser.
 */
export const environment = {
  production: true,
  useMockApi: false,
  apiBaseUrl: 'https://api.your-domain.com/api',
};
