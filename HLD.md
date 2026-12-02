# High-Level Design (HLD) — ReFind

## 1. System Architecture
ReFind uses a **Modular Monolith** backend (`com.refind`) paired with a **Single-Page Application (SPA)** frontend and **MongoDB** persistence.

```
[ React + TypeScript + Vite SPA ]
        |  HTTPS (REST) + WSS (STOMP/SockJS)
        v
[ Spring Boot 3.3 Modular Monolith ]
  ├── Security Layer (JWT + BCrypt + RateLimitFilter)
  ├── Controllers (Thin HTTP & STOMP endpoints)
  ├── Services (Business Logic, Matching Engine, Recovery Workflow)
  ├── Repositories (Spring Data MongoDB + MongoTemplate)
  └── Integrations (Cloudinary REST API, JavaMailSender)
        |
        v
[ MongoDB (8 Collections + Indexes) ]
```

## 2. Core Modules
1. **Identity & Access (`auth`, `security`)**: Stateless JWT authentication, BCrypt password hashing (strength 12), role-based access (`USER`, `ADMIN`), sliding-window rate limiting on `/api/auth/**`.
2. **Item Registry (`items`)**: Lost/Found CRUD, dynamic MongoDB criteria search, private identifying detail redaction.
3. **Smart Matching Engine (`matching`)**: Evaluates opposite-type reports using configurable weights (`category`, `location`, `date`, `description`) and an extensible `ImageSimilarityProvider` interface.
4. **Ownership Verification & Recovery (`claims`)**: Enforces human review and dual-party handover confirmation across `ACTIVE -> MATCHED -> CLAIMED -> RECOVERED` (plus `CLOSED`).
5. **Real-Time Messaging & Notifications (`messaging`, `notifications`, `websocket`)**: Persistent MongoDB conversations/messages + STOMP topic/user-queue delivery.
6. **Moderation & Audit (`admin`, `auditLogs`)**: Full audit trail for registrations, item lifecycle, claims, handovers, and admin actions.
