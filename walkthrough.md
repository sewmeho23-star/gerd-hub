# Security Summary

**Reviewed Files**: 69
**Issues Resolved**: 9

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Admin Authorization Check | `src/services/commentsService.ts` | 207 | Comment deletion lacked an explicit admin session check and silently ignored database errors. | High | Fixed | Enforced `requireAuthorizedAdmin()` before deleting comments and surfaced remote delete errors. |
| Admin Authorization Check | `src/services/resourceRequestService.ts` | 160 | Updating request statuses and deleting community requests could be invoked without checking admin privileges. | High | Fixed | Enforced `requireAuthorizedAdmin()` in both `updateResourceRequestStatus` and `deleteResourceRequest`, plus explicit error propagation. |
| Cross-Origin Request Protection | `server.ts` | 815 | State-changing `POST` endpoints (`/api/social/disconnect` and `/api/social/share`) relied on signed session cookies without checking request origin. | High | Fixed | Added `isSameOriginRequest(req)` checking `Origin`/`Referer` against the app host and rejecting cross-origin requests with HTTP `403`. |
| OAuth Popup Origin Scoping | `server.ts` | 350 | OAuth callback HTML posted account connection results to the opener window without scoping the destination origin. | Medium | Fixed | Bound `postMessage` to `expectedOrigin` derived from the signed OAuth state `redirectUri` (falling back to the current origin). |
| Active Markup File Uploads | `src/services/supabaseClient.ts` | 483 | Upload helpers accepted arbitrary MIME types/extensions such as SVG or HTML that can execute scripts if opened directly. | High | Fixed | Enforced bucket-specific MIME/extension allowlists, file size caps, and explicit rejection of SVG/HTML/XML/JS files across `uploadAssetFile`, `uploadSupportReceiptOrQr`, and `uploadConsultingReceipt`. |
| Unvalidated Query Identifier | `src/services/supabaseClient.ts` | 331 | `user.id` was interpolated into a Supabase `.or(...)` filter expression without format verification. | Medium | Fixed | Validated `user.id` against a strict UUID pattern (`UUID_RE`) before running the `.or(...)` lookup. |
| External Link & Handle Injection | `src/utils/sanitize.ts` | 136 | User-supplied Telegram handles and custom payment/QR URLs could carry extra path segments, query parameters, or invalid schemes into external links and image tags. | Medium | Fixed | Added `sanitizeTelegramHandle` (stripping `@` and restricting to `[A-Za-z0-9_]` up to 32 chars) and guarded QR images and external links against empty `sanitizeUrl` results. |
| Off-Origin Social Share URL & Graph Path | `server.ts` | 606 | `/api/social/share` accepted arbitrary external `articleUrl` domains and interpolated Facebook target IDs directly into Graph API paths. | Medium | Fixed | Confined `articleUrl` to same-origin `http(s)` or relative paths (rebuilding canonical links otherwise) and validated/URL-encoded `targetId`. |
| Hook Ordering & Unhandled Async Errors | `src/components/ConsultingModal.tsx` | 190 | A `useState` hook and timer cleanup were declared after an early `if (!isOpen) return null` return, and several async handlers lacked `try/catch` or unmount guards. | Medium | Fixed | Moved hooks above conditional returns, added unmount/timer cleanup across modals and services, wrapped admin upload/request actions in `try/catch`, and removed dead symbols and duplicate helpers. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Secrets & Environment Keys | `server.ts` | Social OAuth client secrets and cookie signing keys are read strictly from server `process.env`; browser code uses only public Supabase anon configuration. |
| HTML & Rich Text Rendering | `src/utils/sanitize.ts` | Zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval` usage across components; all user-supplied text passes through `sanitizePlainText`/`sanitizeRichText`. |
| External Links | `src/components/` | Every external anchor opening in a new tab uses `rel="noopener noreferrer"` and protocol validation (`http:` / `https:` only via `sanitizeUrl`). |
| Dependency Security | `package.json` | Verified all 286 installed packages with `bun audit` — 0 known dependency vulnerabilities reported. |

---

## PoC Verification

### Unauthenticated Admin Moderation Actions

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Admin Authorization Check |
| Impact | High |
| Affected File | `src/services/commentsService.ts:207` & `src/services/resourceRequestService.ts:160` |
| Test Scenario | Non-admin caller invokes `deleteResourceComment('seed-c1')` or `updateResourceRequestStatus('req-seed-1', 'Fulfilled')` while unauthenticated. |

#### How It Was Fixed
Both moderation helpers now invoke `await requireAuthorizedAdmin()` as their first statement and throw on failed remote mutations instead of silently updating local state.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Caller invokes `deleteResourceComment('seed-c1')` without an authorized admin session | Execution enters `commentsService.ts:207` |
| 2 | `await requireAuthorizedAdmin()` verifies the current session against `verifyAdminAccess` (`supabaseClient.ts:333`) | Throws `Unauthorized: Admin session required` before touching local cache or Supabase |
| 3 | Same gate runs at `resourceRequestService.ts:164` and `resourceRequestService.ts:179` | **Blocked with Unauthorized Error** |

#### Conclusion
**Fix Verified** - Neither comment deletion nor resource-request status changes/deletions can proceed without an active, verified admin session.

---

### Active SVG / HTML Script Upload

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unrestricted File Upload (Stored Script Risk) |
| Impact | High |
| Affected File | `src/services/supabaseClient.ts:483` & `src/services/supportService.ts:431` |
| Test Scenario | User selects a malicious `receipt.svg` or `payload.html` containing embedded `<script>` tags for upload to `media-assets` or `receipts`. |

#### How It Was Fixed
Upload helpers enforce bucket-specific MIME/extension allowlists, file size bounds, and an explicit blocklist for SVG, HTML, XHTML, XML, and JS payloads regardless of file extension or browser-reported MIME type.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malicious `receipt.svg` (`image/svg+xml`) is passed to `uploadSupportReceiptOrQr(file)` (`supportService.ts:431`) or `uploadAssetFile('media-assets', file)` (`supabaseClient.ts:483`) | File size and metadata are inspected |
| 2 | Extension (`svg`) and MIME (`image/svg+xml`) hit the active markup check (`supportService.ts:438-444`, `supabaseClient.ts:502-504`) | Throws explicit error rejecting SVG/HTML payloads |
| 3 | Upload aborts before calling Supabase Storage or reading a `FileReader` data URL | **Upload Rejected Before Storage** |

#### Conclusion
**Fix Verified** - Active SVG/HTML markup files cannot be uploaded into asset, book, APK, support QR, or consulting receipt storage flows.

---

### Cross-Origin Social API POST & Off-Origin Share URL

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Request Origin Check & Unvalidated Share URL |
| Impact | High |
| Affected File | `server.ts:815` & `server.ts:877` |
| Test Scenario | Third-party page sends a credentialed `POST /api/social/share` with `Origin: https://attacker.example` and `articleUrl: "https://phishing.example/login"`. |

#### How It Was Fixed
State-changing social routes require `isSameOriginRequest(req)` before reading session cookies or publishing, and `/api/social/share` restricts `articleUrl` to same-origin `http(s)` or relative paths (reconstructing canonical `?article=<id>` URLs otherwise).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Cross-origin `POST /api/social/share` arrives at `server.ts:865` | Enters origin validation guard |
| 2 | `isSameOriginRequest(req)` (`server.ts:815-837`) compares `Origin`/`Referer` host against `getBaseAppUrl(req)` and `Host` | Returns `false`; server responds HTTP `403` and exits |
| 3 | Even on a same-origin request, `articleUrl` (`server.ts:877-892`) rejects mismatched origins and falls back to `${baseUrl}/?article=...` | **Cross-Origin Request Blocked & URL Confined** |

#### Conclusion
**Fix Verified** - Cross-origin cookie-authenticated requests are blocked with HTTP `403`, and outbound social posts only reference canonical same-origin article links.

---

### OAuth Callback `postMessage` Origin Restriction

#### Summary
| Field | Value |
|---|---|
| Issue Type | Overly Broad `postMessage` Target Origin |
| Impact | Medium |
| Affected File | `server.ts:299` & `server.ts:753` |
| Test Scenario | OAuth popup completes `/auth/callback` while navigated or framed alongside an untrusted origin. |

#### How It Was Fixed
The OAuth callback derives `expectedOrigin` from the signed server-encrypted `savedState.redirectUri` (with fallback to `getBaseAppUrl(req)` / `window.location.origin`) and passes that exact origin to `window.opener.postMessage`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Callback handler decrypts `savedState` (`server.ts:750`) | Extracts trusted `redirectUri` |
| 2 | `expectedOrigin` (`server.ts:753-761`) resolves to the app origin and is embedded into `renderPopupHtml` (`server.ts:299`) | Exact origin serialized into popup script |
| 3 | Popup calls `window.opener.postMessage(msg, targetOrigin)` (`server.ts:347-350`) | **Browser Delivers Message Only to Matching Origin** |

#### Conclusion
**Fix Verified** - OAuth status messages are scoped strictly to the expected application origin rather than any listening window.

---

### Telegram Handle & QR/Custom Link Injection

#### Summary
| Field | Value |
|---|---|
| Issue Type | Path/Query Injection in External Links & Image Sources |
| Impact | Medium |
| Affected File | `src/utils/sanitize.ts:136` & `src/components/ConsultingModal.tsx` |
| Test Scenario | User enters `@evil/joinchat?invite=123` as a Telegram handle or `javascript:alert(1)` in a custom QR/method URL field. |

#### How It Was Fixed
`sanitizeTelegramHandle` strips `@` prefixes and removes all characters outside `[A-Za-z0-9_]`, while QR image previews and custom payment links guard against empty results from `sanitizeUrl`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malicious handle `@evil/joinchat?invite=123` enters comment submission (`commentsService.ts:141`) or consulting confirmation link | Passed to `sanitizeTelegramHandle` (`sanitize.ts:136`) |
| 2 | Non-alphanumeric/underscore characters (`/`, `?`, `=`) are stripped (`sanitize.ts:142`) | Normalizes cleanly to `eviljoinchatinvite123` |
| 3 | `javascript:alert(1)` passed to `sanitizeUrl` (`sanitize.ts:54`) returns `''` and conditional rendering skips the `<img>` / `<a>` element | **Unsafe Characters & Schemes Rejected** |

#### Conclusion
**Fix Verified** - External `t.me` links cannot inject path/query parameters and unsafe URI schemes never reach image or anchor attributes.
