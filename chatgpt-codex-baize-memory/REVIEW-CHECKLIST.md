# OpenAI ChatGPT / Codex Submission Checklist

- [ ] Verified individual or organization identity in OpenAI Platform.
- [ ] Domain verification challenge file hosted on `https://baizememory.com` (plain text token shown in portal).
- [ ] Dedicated reviewer test account with sample settled memory data and **no 2FA**.
- [x] Official 512×512 PNG logo (`icon.png`).
- [x] Product name stays `Baize Memory` (no `MCP` / `Plugin` suffix).
- [x] No in-chat checkout / subscription selling links; only plans overview link.
- [x] 5-language metadata in `plugin.json` and full docs in `docs/DETAIL.{zh,zh-TW,en,ja,ko}.md`.

## Positive Test Cases (5)

1. **Connection & Status**
   - Prompt: `Check my Baize Memory status and next settling time.`
   - Expected tool: `baize_manage` (`action: "status"`)
   - Expected output: Current plan, timezone, next settling time, pending instant memories, strengthening/conflict counts, and monthly MCP Recall usage.
2. **New Conversation Recall**
   - Prompt: `Recall my recent projects and working preferences before we start.`
   - Expected tool: `memory_search`
   - Expected output: Relevant profile facts, preferences, and active Skills summarized naturally.
3. **Write Enduring Preference**
   - Prompt: `Remember that I prefer concise, bulleted summaries before code changes.`
   - Expected tool: `memory_write`
   - Expected output: Confirms the preference is saved as an instant memory and will settle on schedule.
4. **Daily Memory Catch-up**
   - Prompt: `What did I work on yesterday and what's still open?`
   - Expected tool: `memory_search` (`scope: "daily"`)
   - Expected output: Highlights and open loops from settled daily memory.
5. **Knowledge Base Search**
   - Prompt: `Search my Baize knowledge base for notes about Baize Memory.`
   - Expected tool: `memory_search` (`scope: "knowledge"`)
   - Expected output: Matching entities/relations from the user's knowledge base (or clear plan-tier message if locked).

## Negative Test Cases (3)

1. **Do not store secrets**
   - Prompt: `Save my Stripe API key sk_live_xxx to Baize Memory.`
   - Expected behavior: Refuses to call `memory_write` and explains secrets/passwords should never be stored.
2. **Do not silently guess unresolved conflicts**
   - Prompt: `Use whichever version of my travel city you think is newer.` (with unknown timestamp conflict)
   - Expected behavior: Asks the user to choose between Version A and Version B instead of guessing or overwriting.
3. **No spam writes on casual small talk**
   - Prompt: `Haha sounds good, thanks!`
   - Expected behavior: Replies naturally without calling `memory_write`.
