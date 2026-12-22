# Forms and lead capture

| Method | Details |
|---|---|
| **LB Forms** | Builder with fields, styling and success message; embed code or share link; submissions list; creates a lead and can fire workflows |
| **Facebook Lead Ads** | Connect Facebook, choose pages and forms; leads arrive by webhook and by scheduled sync. Layered recovery: recent (15 min), gap fill (hourly), comprehensive (daily), deep (weekly) |
| **Webhooks / API** | Inbound webhook URL per company to push leads from other tools; outbound webhooks (HMAC-signed) for events |
| **Import** | CSV and Excel with column mapping |
| **Manual** | Add lead on web or mobile |

## Ad attribution for web leads
LB Forms (embedded or shared) and inbound webhooks can carry the visitor's ad click and browser ids so Meta can match the lead for the Conversions API. For a webhook, include `fbc`, `fbp`, `fbclid`, `event_source_url`, `event_id`, `client_ip_address` and `client_user_agent` in the payload. Only a new lead takes them.

## Returning leads
A lead who comes in again through a webhook or a Facebook form is updated, not duplicated. If nobody has touched the lead for 30 days, they are also welcomed again (see [conversations and WhatsApp](conversations-and-whatsapp.md)).

## Reliability
Synced leads are de-duplicated, Facebook tokens are stored encrypted and checked for expiry (users are notified to reconnect), and health monitoring alerts on sync failures.
