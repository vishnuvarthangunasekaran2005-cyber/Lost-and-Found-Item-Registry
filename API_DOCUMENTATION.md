# API Documentation — ReFind

All responses follow the envelope:
```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "timestamp": "2026-12-01T12:00:00Z"
}
```

## Public & Auth
- `GET /api/public/stats` — Live platform statistics.
- `GET /api/public/recent-items` — Latest active/matched/claimed items.
- `POST /api/auth/register` — Register user (`fullName`, `email`, `password`, `phone?`, `city?`).
- `POST /api/auth/login` — Authenticate and receive JWT.
- `GET /api/auth/me` — Get current authenticated user profile.

## Items
- `GET /api/items` — Search & filter (`q`, `type`, `category`, `city`, `status`, `dateFrom`, `dateTo`, `sortBy`, `sortDir`, `page`, `size`).
- `GET /api/items/{id}` — Get item detail (private details shown only to owner/admin).
- `GET /api/items/my` — Get authenticated user's reports.
- `POST /api/items` — Create lost/found report (triggers Smart Matching Engine).
- `PUT /api/items/{id}` — Update own report.
- `PATCH /api/items/{id}/close` — Close own report.
- `DELETE /api/items/{id}` — Delete own report.

## Smart Matches
- `GET /api/matches/my` — List matches involving the current user's reports.
- `GET /api/matches/item/{itemId}` — List matches for a specific report.
- `PATCH /api/matches/{matchId}/dismiss` — Dismiss a match.

## Claims & Recovery
- `POST /api/claims` — Submit ownership claim with verification answer & private evidence URLs.
- `POST /api/claims/{claimId}/evidence` — Append additional verification evidence.
- `PATCH /api/claims/{claimId}/review` — Approve/reject claim (`approved`, `reviewNotes`).
- `PATCH /api/claims/{claimId}/confirm-handover` — Confirm physical handover (dual-party -> `RECOVERED`).
- `GET /api/claims/submitted` | `GET /api/claims/received` — List claims.
- `GET /api/claims/{claimId}/audit` — View claim audit trail.

## Messaging (REST + STOMP `/ws`)
- `POST /api/messages/conversations` — Start or retrieve 1-to-1 conversation.
- `GET /api/messages/conversations` — List user conversations with unread counts.
- `GET /api/messages/conversations/{id}` — Paginated message history.
- `POST /api/messages/conversations/{id}` — Send message via REST.
- `PATCH /api/messages/conversations/{id}/read` — Mark conversation read & emit read receipt.
- STOMP: Send to `/app/conversations/{id}/send`, subscribe to `/topic/conversations/{id}`, `/user/queue/notifications`, `/user/queue/messages`.

## Notifications, Dashboard, Uploads & Admin
- `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all`
- `GET /api/dashboard` — Authenticated user statistics, notifications, and activity.
- `POST /api/uploads/images` — Multipart image upload (JPEG/PNG/WebP, max 5MB).
- `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/{id}/suspension`, `GET /api/admin/items`, `PATCH /api/admin/items/{id}/flag`, `GET /api/admin/audit-logs` (`ROLE_ADMIN` required).
