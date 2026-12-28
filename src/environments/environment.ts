/**
 * Production static frontend. Use the built-in mock until a real backend
 * has been deployed; never put an LLM API key in the frontend.
 */
export const environment = {
  production: true,
  useMockApi: false,
  apiBaseUrl: 'http://3.25.165.34:3000/api',
};
