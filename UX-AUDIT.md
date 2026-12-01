# EstateOS — UI/UX audit & brand system (PETRA)

_Date: 2026-12-01 · Scope: the whole desktop app (light, dark, Bangla, English)_

## 1. Brand system

### Palette
| Token | Hex | Role | Rules |
|---|---|---|---|
| Deep Teal Green | `#075B62` | Primary brand: primary buttons, links, selected states, hero surfaces, charts series 1, print headings | Main action colour. White text on teal is AA. |
| Champagne Gold | `#C6A15B` | Premium accent: active-nav indicator, active-tab top line, hero KPI top rule, "warning / attention" chips, wordmark "OS", letterhead rule | **Never use gold as body text on white** (contrast 2.4:1). Use it as a line, a fill behind dark text, or text on teal/charcoal. Darker gold `#8a6d36` is used for gold text on light backgrounds. |
| Charcoal Black | `#252525` | Text colour (light theme), dark-theme base surface, "sold" units | Dark theme surfaces: `#1c1c1c` / `#252525` / `#2b2b2b`. |
| PETRA Navy | `#0E1E36` | Logo only | Not used in UI chrome, so the mark stays distinct. |

A 16-step brand ramp is generated from the teal seed for Fluent UI v9, so every component (focus rings, toggles, progress bars, selection) takes the brand colour automatically. The chart palette runs teal → gold → muted teal → bronze → slate.

### Typography
- **Montserrat** (400/500/600/700) for Latin text and all numbers. Lining figures are on, and amounts use tabular figures so columns of taka align.
- **Tiro Bangla** for Bangla script. The font stack is `Montserrat, Tiro Bangla`: Montserrat has no Bengali glyphs, so Bangla text falls back to Tiro Bangla automatically. Mixed text and digits still render in Montserrat.
- Both fonts are bundled offline in the UI and embedded in every PDF and print.
- Scale: base 13 px, captions 11–12 px, page titles 20 px/600, KPI values 22 px/700, hero headline 44 px/700 at −1 px tracking. Montserrat is wide, so the base size was reduced from 14 to 13 px. This keeps table density close to Fluent's.

### Logo usage
- The PETRA mark is the app/installer icon: a rounded square on light `#F0F2F6`, which reads in both light and dark taskbars.
- The product wordmark is "Estate**OS**", with OS in gold.
- The developer credit "Developed by ◢ PETRA" appears on the login, the setup wizard, the status bar, Settings → About, the installer copyright and the footer of every printout.
- On dark surfaces a white mark is used (login hero watermark). On light surfaces the app icon is used.

## 2. Findings and what changed

| # | Area | Finding | Severity | Status |
|---|---|---|---|---|
| 1 | Brand | Generic teal with no identity; no developer branding | High | **Fixed:** PETRA palette, logo, wordmark, credit line everywhere |
| 2 | Typography | System font only; Bangla in Noto with mismatched metrics | High | **Fixed:** Montserrat + Tiro Bangla in UI and prints |
| 3 | Login | Plain split screen, no value message, no trust signals | Medium | **Fixed:** branded hero (teal→charcoal, gold rule, watermark mark), bilingual headline, trust pills (offline, bilingual, audit/backup), cleaner form |
| 4 | Dashboard visibility | KPIs were plain numbers; no prioritisation; full taka values overflowed | High | **Fixed:** icon chips per KPI, two hero KPIs (cash, collections) on teal with gold rule, tone colours (red overdue, gold attention), compact crore/lakh display with the exact amount underneath and in a tooltip |
| 5 | Daily management | No "what do I do today" view; users had to visit many lists | High | **Added "Today's work" queue:** collections due in 7 days (count + amount), lead follow-ups, approvals waiting, cheques to deposit/clear, unposted receipts, vendor bills due, overdue snags. Each item is one click to the filtered list/report |
| 6 | Speed of common tasks | Creating a receipt/lead/voucher needed 3–4 clicks through the navigation | Medium | **Added:** quick-action row on the dashboard and a global **+ New** menu in the title bar (sale, receipt, lead, customer, requisition, issue, DPR, voucher, vendor payment), permission-aware |
| 7 | Navigation | ~100 menu items; hard to scan; no way back to recent records | High | **Added:** menu filter box (searches English + Bangla labels), "Recent" group with the last records opened, gold active indicator, active tab marked with a gold top line |
| 8 | Record forms | Booking/bill status hidden among 30+ fields; collectors could not see what is due | High | **Added summary strip** on bookings, purchase bills, running bills, work orders, landowner agreements and loans: total / paid / balance, overdue and next due date (bookings), progress bar |
| 9 | Workflow integrity | The status field was editable by hand on workflow documents | High | **Fixed:** status is read-only on documents that have workflow actions; it changes only through actions (post, approve, cancel…) |
| 10 | Unit chart | Colours did not relate to the brand; "sold" vs "booked" hard to tell | Low | **Fixed:** available green, hold gold, booked teal, sold charcoal, landowner bronze, blocked grey |
| 11 | Dark mode | Pure-black/blue-grey surfaces looked cold; low contrast for links | Medium | **Fixed:** charcoal surfaces, lighter brand foreground for links/selection |
| 12 | Bangla dashboard | Alerts, KPI sub-labels and "Details" links were English only | Medium | **Fixed** (server returns Bangla when the UI is Bangla) |
| 13 | Prints | Generic letterhead | Medium | **Fixed:** teal letterhead rule + gold accent line, teal table headers, gold-edged amount box, brand fonts, PETRA footer |

## 3. Recommended next steps (not yet built)

Priority order:

1. **Customer 360 page:** profile, all bookings, payment timeline, documents, call log and a "send due notice" action on one screen. Today this information is spread over a record, its Related tab and the statement page.
2. **Collection officer mode:** a work list of overdue customers sorted by days late. Include click-to-call/WhatsApp links, a promise-to-pay date and a quick-receipt button. Track promises vs actual.
3. **SMS/WhatsApp reminders:** due/overdue reminders and receipt confirmations through a Bangladeshi SMS gateway. This needs a provider account and API key.
4. **Saved views shared in the database:** today they are per computer. Team-wide "Overdue > 90 days" style views would help managers.
5. **Approval from the dashboard:** approve/reject inline from the "waiting for approval" item without opening the record.
6. **Tab titles follow the language switch:** titles of tabs opened before switching stay in the old language until reopened.
7. **District/upazila pickers:** the bundled geo data can turn the address fields into cascading dropdowns.
8. **Owner mobile summary:** a scheduled PDF (daily cash, collections, overdue) e-mailed to directors.
9. **Accessibility pass:** run an automated axe check on all pages and test keyboard flow in the booking wizard and line editors. Add a visible skip-to-content link.
10. **Empty states with guidance:** show first-time hints on module landing lists, for example "Create your first project → then buildings → then units".

## 4. Design rules for future work
- One primary (teal) button per header. Secondary actions are subtle; destructive actions confirm and offer undo.
- Gold marks emphasis and "attention", never body text on light backgrounds.
- Money is right-aligned in tabular figures, ৳ with lakh/crore grouping. Large KPIs use crore/lakh with the exact figure available.
- Every number on a dashboard is clickable and drills to the list or report it came from.
- Status changes only through actions, never by editing the status field.
- Bangla and English must be equal citizens: every new string gets both.
