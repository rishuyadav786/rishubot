/**
 * Production static frontend. Use the built-in mock until a real backend
 * has been deployed; never put an LLM API key in the frontend.
 */
export const environment = {
  production: true,
  useMockApi: false,
  apiBaseUrl: 'http://rishubot-server-env.eba-4ygsmfcm.ap-southeast-2.elasticbeanstalk.com/api',
};
