import '../shared/protocol'

/**
 * Orca's frame->worker IPC strictly validates `input` as JSON (`JsonValue`).
 * Plain JS objects with `{ key: undefined }` are rejected with `input: Invalid input`.
 * Stripping `undefined` keys before calling `window.orca.plugin.request` prevents this.
 */
export async function requestWorker<K extends keyof import('orca').PluginRequests>(
  name: K,
  input: import('orca').PluginRequests[K]['input'],
  options?: { timeoutMs?: number }
): Promise<import('orca').PluginRequests[K]['output']> {
  const cleanInput =
    input === undefined ? undefined : (JSON.parse(JSON.stringify(input)) as typeof input)
  return window.orca.plugin.request(name, cleanInput as never, options) as Promise<
    import('orca').PluginRequests[K]['output']
  >
}
