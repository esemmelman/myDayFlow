# myDayFlow

An Android-first web agenda based on DayFlow. Serve this folder as a static site over HTTPS and open it in Chrome. Use Add to Home screen for quick access.

Tap a date to add an item or an item to edit its properties. The calendar icon jumps to any date. The agenda shows 14 consecutive dates, then later occupied dates and unscheduled items.

Local items stay in browser storage. Connect uses the original DayFlow Supabase project and merges local items into the signed-in account. Edits and deletions sync to DayFlow. This version does not automatically move all-day items to tomorrow.

For the mobile smoke test, install Chrome, run npm install --no-save playwright-core and then node mobile.cjs.
