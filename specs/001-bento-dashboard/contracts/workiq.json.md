# Contract: data/workiq.json

**Source**: Work IQ MCP (M365 data)
**Writer**: Copilot refresh agent (`refresh-dashboard.prompt.md`)
**Reader**: Today's Focus widget, Comms Snapshot widget

## Schema

```json
{
  "fetchedAt": "2026-05-09T08:30:00.000Z",
  "data": {
    "meetings": [
      {
        "id": "AAMkAGI2...",
        "title": "Sprint Planning",
        "startTime": "2026-05-09T09:00:00.000Z",
        "endTime": "2026-05-09T10:00:00.000Z",
        "attendeeCount": 8,
        "status": "accepted",
        "webUrl": "https://outlook.office365.com/calendar/item/...",
        "joinLink": "https://teams.microsoft.com/l/meetup-join/..."
      }
    ],
    "emails": [
      {
        "id": "AAMkAGI2...",
        "senderName": "Jane Smith",
        "subject": "Re: Q2 Planning",
        "bodyPreview": "Thanks for the update. I think we should...",
        "receivedAt": "2026-05-09T07:45:00.000Z",
        "isRead": false,
        "isImportant": true,
        "webUrl": "https://outlook.office365.com/mail/inbox/id/..."
      }
    ]
  }
}
```

## Field Specifications

### meetings[]

| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | string | No | Unique calendar event ID |
| title | string | No | Event subject |
| startTime | ISO 8601 | No | Event start |
| endTime | ISO 8601 | No | Event end |
| attendeeCount | number | No | ≥ 0 |
| status | string | No | RSVP status: `"accepted"`, `"tentative"`, `"declined"`, or `"none"` |
| webUrl | URL string | No | Outlook web link |
| joinLink | URL string | Yes (null) | Teams/Zoom join URL, null if no online meeting |

### emails[]

| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | string | No | Unique message ID (used for dedup between widgets) |
| senderName | string | No | Sender display name |
| subject | string | No | Email subject line |
| bodyPreview | string | No | Truncated preview (max ~200 chars) |
| receivedAt | ISO 8601 | No | Received timestamp |
| isRead | boolean | No | Read status |
| isImportant | boolean | No | Important/flagged status |
| webUrl | URL string | No | Outlook web link |

## Ordering

- `meetings`: Sorted by `startTime` ascending (earliest first)
- `emails`: Sorted by `receivedAt` descending (most recent first)
