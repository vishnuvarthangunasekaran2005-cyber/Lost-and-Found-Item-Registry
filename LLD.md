# Low-Level Design (LLD) — ReFind

## 1. Backend Package Structure (`com.refind`)
- `config`: `SecurityConfig`, `WebSocketConfig`, `WebMvcConfig`, `RateLimitFilter`, `DataSeeder`
- `security`: `JwtService`, `JwtAuthenticationFilter`, `CustomUserDetailsService`, `UserPrincipal`, `WebSocketAuthInterceptor`
- `model`: MongoDB `@Document` entities and domain enums
- `repository`: Spring Data `MongoRepository` interfaces
- `dto`: Request/Response DTOs with Jakarta Bean Validation annotations
- `mapper`: `DtoMapper` (enforces field-level privacy redaction for `privateIdentifyingDetails` and `privateEvidenceUrls`)
- `service`: Business logic, ownership checks, matching algorithm, state transitions
- `controller` & `websocket`: Thin REST & STOMP handlers
- `exception`: `GlobalExceptionHandler` + typed `ApiException` hierarchy
- `util` & `validation`: `TextSimilarityUtil`, `GeoLocationUtil`, `FileValidationUtil`

## 2. Smart Matching Scoring Formula
$$\text{Score} = (0.30 \cdot S_{\text{category}} + 0.25 \cdot S_{\text{location}} + 0.20 \cdot S_{\text{date}} + 0.25 \cdot S_{\text{description}}) \times 100$$
- **Duplicate Prevention**: Unique compound index on `(lostItemId, foundItemId)` in `matches`.
- **Strong Match Threshold**: $\ge 70\%$ triggers automatic `POTENTIAL_MATCH` notifications and optional email alerts.

## 3. Recovery State Machine
1. `ACTIVE` — Report published.
2. `MATCHED` — Smart Matching Engine links opposite-type candidate (`score >= 45%`).
3. `CLAIMED` — Item reporter or Admin approves a `PENDING` ownership claim.
4. `RECOVERED` — Both claimant and item reporter confirm physical handover.
5. `CLOSED` — Reporter closes an unresolved report.
