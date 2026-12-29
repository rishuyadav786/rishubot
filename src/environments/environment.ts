/**
 * Production static frontend. Use the built-in mock until a real backend
 * has been deployed; never put an LLM API key in the frontend.
 */
export const environment = {
  production: true,
  useMockApi: false,
  apiBaseUrl: 'https://d3u74su6spsuzz.cloudfront.net/api',
};
