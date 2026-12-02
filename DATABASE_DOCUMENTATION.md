# Database Documentation — ReFind (MongoDB)

## Collections & Indexes

1. **`users`**
   - Fields: `_id`, `fullName`, `email`, `passwordHash`, `phone`, `city`, `role` (`USER` | `ADMIN`), `suspended`, `suspensionReason`, `createdAt`, `updatedAt`.
   - Indexes: Unique index on `email`.

2. **`items`**
   - Fields: `_id`, `reporterId`, `reporterName`, `type` (`LOST` | `FOUND`), `status` (`ACTIVE` | `MATCHED` | `CLAIMED` | `RECOVERED` | `CLOSED`), `title`, `category`, `description`, `privateIdentifyingDetails`, `verificationQuestion`, `location`, `city`, `incidentDate`, `approximateTime`, `imageUrls`, `flagged`, `flagReason`, `ownerHandoverConfirmed`, `ownerHandoverAt`, `finderHandoverConfirmed`, `finderHandoverAt`, `recoveredAt`, `createdAt`, `updatedAt`.
   - Indexes: `reporterId`, `type`, `status`, `category`, `city`, text index on `title`/`description`, compound index `(type, status, category)`.

3. **`matches`**
   - Fields: `_id`, `lostItemId`, `foundItemId`, `lostReporterId`, `foundReporterId`, `scorePercentage`, `reasons`, `dismissed`, `createdAt`.
   - Indexes: Unique compound index `(lostItemId, foundItemId)`, indexes on `lostReporterId`, `foundReporterId`.

4. **`claims`**
   - Fields: `_id`, `itemId`, `itemTitle`, `itemOwnerId`, `claimantId`, `claimantName`, `matchId`, `status` (`PENDING` | `APPROVED` | `REJECTED` | `HANDOVER_CONFIRMED`), `ownershipProofDescription`, `verificationAnswer`, `privateEvidenceUrls`, `reviewNotes`, `reviewedAt`, `claimantHandoverConfirmed`, `claimantHandoverAt`, `ownerHandoverConfirmed`, `ownerHandoverAt`, `createdAt`, `updatedAt`.
   - Indexes: Compound index `(itemId, claimantId)`, indexes on `itemOwnerId`, `claimantId`.

5. **`conversations`**
   - Fields: `_id`, `participantIds`, `participantNames`, `itemId`, `itemTitle`, `lastMessagePreview`, `lastMessageAt`, `unreadCounts`, `createdAt`, `updatedAt`.
   - Indexes: `participantIds`.

6. **`messages`**
   - Fields: `_id`, `conversationId`, `senderId`, `senderName`, `content`, `attachmentUrl`, `readByUserIds`, `createdAt`.
   - Indexes: Compound index `(conversationId, createdAt)`.

7. **`notifications`**
   - Fields: `_id`, `userId`, `type`, `title`, `message`, `referenceId`, `referenceType`, `read`, `createdAt`.
   - Indexes: Compound index `(userId, read, createdAt)`.

8. **`auditLogs`**
   - Fields: `_id`, `actorId`, `actorEmail`, `action`, `targetType`, `targetId`, `details`, `createdAt`.
   - Indexes: `actorId`, `targetType`, `targetId`.
