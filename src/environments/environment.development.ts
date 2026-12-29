/**
 * Development environment — loaded by `ng serve` / default build config.
 *
 * `useMockApi: true` means ChatService/AgentService/UploadService resolve
 * every request against MockAgentService instead of the network, so the
 * whole app works with zero backend. Flip to `false` once a backend exists
 * at `apiBaseUrl` — no component code needs to change, see core/api/*.
 */
export const environment = {
  production: false,
    useMockApi: false,
    apiBaseUrl: 'https://d3u74su6spsuzz.cloudfront.net/api',
};
