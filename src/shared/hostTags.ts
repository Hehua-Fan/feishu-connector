/**
 * The host marks its own prompt blocks with `[TAG]…[/TAG]`. Text that comes from
 * users, documents, or chat history is concatenated into the same prompt, so it
 * must not be able to open or close such a block.
 */
const HOST_TAG_RE =
  /\[(?=\s*\/?\s*(?:(?:DEV|A2A|FEISHU)_|BOT_ROLE_AND_RULES|BUSINESS_CONTEXT|STRICT_READ_ONLY_MODE|Recent Chat Context|Quoted Card Context|用户直接引用的消息|飞书文档|飞书合并转发|用户随消息附带|用户本次提问|CONTEXT_IMAGE))/gi

/** Replaces the `[` of host tags with a full-width `［`; everything else is untouched. */
export function escapeHostTags(text: string): string {
  return text.replace(HOST_TAG_RE, '［')
}
