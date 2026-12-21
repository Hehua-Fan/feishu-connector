import * as tls from 'node:tls'

export interface SystemCaTrustResult {
  default: number
  system: number
  total: number
  installed: boolean
}

export interface TlsCaApi {
  getCACertificates?: (type: 'default' | 'system') => string[]
  setDefaultCACertificates?: (certs: string[]) => void
}

function readCertificates(api: TlsCaApi, type: 'default' | 'system'): string[] {
  const get = api.getCACertificates
  if (typeof get !== 'function') throw new Error('getCACertificates unavailable')
  const certificates = get.call(api, type)
  if (!Array.isArray(certificates)) throw new Error('getCACertificates returned no list')
  return certificates.filter((c): c is string => typeof c === 'string' && c !== '')
}

/**
 * Merges the OS root trust store into Node's default CA list so corporate TLS
 * inspection gateways do not break Feishu/Lark API or WebSocket connections.
 * Verification stays enabled; only certificate counts leave this module.
 */
export function installSystemCaTrust(api?: TlsCaApi): SystemCaTrustResult {
  const result: SystemCaTrustResult = { default: 0, system: 0, total: 0, installed: false }
  try {
    const tlsApi = api ?? (tls as unknown as TlsCaApi)
    if (
      typeof tlsApi.getCACertificates !== 'function' ||
      typeof tlsApi.setDefaultCACertificates !== 'function'
    ) {
      return result
    }
    const defaults = readCertificates(tlsApi, 'default')
    const system = readCertificates(tlsApi, 'system')
    const merged = [...new Set([...defaults, ...system])]
    result.default = defaults.length
    result.system = system.length
    result.total = merged.length
    if (merged.length === 0) return result
    tlsApi.setDefaultCACertificates(merged)
    result.installed = true
  } catch {
    result.installed = false
  }
  return result
}
