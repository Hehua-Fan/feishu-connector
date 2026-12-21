import type { LogStore } from '../store/logStore'
import { PluginManager } from './manager'
import { approvalCardPrivacyPlugin } from './builtins/approvalCardPrivacy'
import { groupReplyPositionPlugin } from './builtins/groupReplyPosition'
import { slashCustomPlugin } from './builtins/slashCustom'
import { trustedSourceNotificationPlugin } from './builtins/trustedSourceNotification'

export {
  clearTrustedSourceVerifiedSenders,
  listTrustedSourceVerifiedSenders,
  TRUSTED_SOURCE_NOTIFICATION_PLUGIN_ID
} from './builtins/trustedSourceNotification'

export { createPluginStorage, PluginManager } from './manager'
export * from './types'

export function createPluginManager(logs: LogStore): PluginManager {
  const manager = new PluginManager(logs)
  manager.register(slashCustomPlugin)
  manager.register(approvalCardPrivacyPlugin)
  manager.register(groupReplyPositionPlugin)
  manager.register(trustedSourceNotificationPlugin)
  return manager
}
