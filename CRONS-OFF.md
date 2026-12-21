# Scheduled jobs switched off

2026-12-20 (his decision): the two diamond-stock jobs are off for now, because the site no longer sells loose diamonds
(engagement rings are priced by carat / colour / clarity on the page) and the jobs were using the database quota.

To switch them back on, put these two entries back into the "crons" list in vercel.json:

```json
[
  {
    "path": "/api/diamonds",
    "schedule": "*/20 * * * *"
  },
  {
    "path": "/api/fancy",
    "schedule": "*/20 * * * *"
  }
]
```
