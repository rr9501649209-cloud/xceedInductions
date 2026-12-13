# FE class dashboard redesign

Open `index.html` in a browser. No build step, no dependencies (one Google Font, with a system fallback).

## Problems in the original
- About 16 destinations compete at the same level (12 tabs plus header buttons and cards).
- The large blue header takes the most attention but carries the least urgent information.
- "What is due, and when?" needs a click. The right panel only links elsewhere.
- Attendance uses a full-width bar to say there is no data.

## Changes
| Before | After |
|---|---|
| Flat row of tabs | 5 groups: Home, Learn, Assess, Community, Progress |
| Large gradient header | Compact title, people and a More menu |
| "Upcoming" links | 7-day due strip plus actual tasks with checkboxes |
| Attendance bar | One line inside the week card |
| Same nav on phones | Drawer plus 5-item bottom bar |

AI Playground sits under Learn because it is a study tool. People sits under Community.

## Files
- `index.html` layout
- `styles.css` design tokens, light and dark themes, responsive rules
- `data.js` sample data
- `app.js` rendering, routing and interactions

## Limits
Data is sample data apart from what the screenshot shows (class details, the two posts, the PPT file).
Downloads, videos, AI replies and feedback submission are placeholders.
