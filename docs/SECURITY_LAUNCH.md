# CareNest production security and launch checklist

Use a staging environment with fictional patients before deploying with clinical data. Record the release commit, operator, verification results, and reviewers. Use OWASP ASVS 5.0 Level 2 for the application security review.

## Configure staging

1. Set `SPRING_PROFILES_ACTIVE=production,google`. Supply `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `CORS_ALLOWED_ORIGINS`, `LAB_REPORTS_DIR`, `REPORT_SCANNER_EXECUTABLE`, and the Google and SMTP settings below through the deployment environment and secret manager. Disable demo accounts and keep sample data out of staging restores. Rotate any credential previously used with development defaults.
2. Serve the frontend and `/api/**` on one HTTPS origin. Route `/api/oauth2/authorization/google` and `/api/login/oauth2/code/google` to the backend through that proxy. Strip untrusted incoming forwarding headers and have the trusted proxy set its own. Block direct access to the backend, database, and scanner. Sessions currently live in the application process. Use one instance or configure session affinity before adding replicas, and enforce sign-in rate limits at the edge. Configure frontend security headers at the edge and test the configured content security policy against sign-in, charts, and downloads.
3. Apply the numbered SQL files in [the migration directory](../backend/db/migrations) to a new PostgreSQL schema using a migration role. On an existing CareNest database, compare the schema to the baseline on a restored copy, then apply the missing numbered migrations beginning with `002_google_identity.sql`. Use a separate runtime database role with only the permissions the API requires. Use verified TLS for a remote database connection. Production startup validates the schema.
4. Place reports on a durable private volume outside any static web root. Point `REPORT_SCANNER_EXECUTABLE` at an absolute path to `clamdscan`, with an up-to-date private ClamAV daemon. Confirm the stream size and scan limits cover CareNest's upload limit. Scan legacy files before serving them and verify their hospital and patient associations. Set alerting on scanner failures and monitor for orphaned uploads after crashes.
5. Run the application as a non-admin service account. Store audit logs in a restricted external log store, apply a retention policy, and alert on repeated sign-in failures, denied medical record access, privileged changes, and scanner failures. Clinical content, passwords, and tokens must stay out of logs.

## Google Sign-In and privileged access

- Create a Google OAuth **Web application** client and register the exact redirect URI `https://<app-origin>/api/login/oauth2/code/google`. Set `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and `GOOGLE_OAUTH_REDIRECT_URI`. Keep the secret in the secret manager. If patients outside the organization need Google sign-in, configure an OAuth audience that permits them.
- Set `GOOGLE_WORKSPACE_DOMAIN` to the domain that manages Platform Admin and Hospital Committee accounts. The Workspace administrator must enforce 2-Step Verification on these accounts and verify the policy. CareNest checks the Google account, verified email, and hosted domain. The Workspace policy supplies the second factor.
- Provision privileged accounts through the approved staff onboarding process. A deployment operator binds the verified Google subject to the correct CareNest staff account in `users.google_subject` after confirming ownership. Use the stable Google subject from a verified OpenID Connect identity. Assign roles and hospital scope through CareNest. If a deployment operator changes these fields or account status directly in SQL, increment the affected user's session version.
- Patients can use Google to create a Patient account. Existing patients sign in with their CareNest password first and choose **Link Google account** in **Health profile**. CareNest requires the same verified email and a password confirmation before linking. Production password creation requires at least 12 characters and at most 72 UTF-8 bytes. Google-linked accounts can regain access through Google account recovery. Password-only patients can request a 20-minute, one-time reset link. Configure and verify the email delivery before enabling real accounts.

## Patient recovery email

Set `SMTP_HOST`, `SMTP_PORT` (defaults to 587), `SMTP_USERNAME`, `SMTP_PASSWORD`, `RECOVERY_FROM_EMAIL`, and `RECOVERY_PUBLIC_ORIGIN`. Use an approved sender and require STARTTLS with certificate and hostname verification. The recovery origin must match the OAuth callback's application origin. Confirm generic responses for unknown addresses and verify that a used or expired link cannot change a password. Validate that old sessions become invalid after a reset.

See [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) and [ClamAV scanning](https://docs.clamav.net/manual/Usage/Scanning.html).

## Record evidence before enabling real data

| Check | Evidence |
| --- | --- |
| Identity | Live Google callback on staging, account-link behavior, enforced staff 2-Step Verification, logout, expiry, and account deactivation |
| Hospital boundaries | Two hospitals and all five roles. Verify patient lookup, reports, prescriptions, account creation, and announcements. Verify patients can grant and revoke 24-hour walk-in lab access for one hospital and that other hospitals and Committee lookup remain outside that grant. |
| Clinical files | Validate type and size controls, a clean upload, a rejected test file, and scanner outage behavior. Confirm downloads enforce authorization and `Cache-Control` prevents shared caching. |
| Dependency and application review | CI backend tests, frontend build, npm and OSV results, secret checks, CodeQL review, and independent ASVS review. Use a supported production dependency baseline and resolve critical and high-risk findings. |
| Database and files | Apply migrations to a restored copy, restore the database and report volume as a consistent pair, and verify authorization and sample downloads after restore. Rehearse rollback. |
| Privacy and operations | Approve applicable retention, deletion and data residency requirements with the deploying organization. Include periodic removal of expired recovery tickets and lab grants. Name the incident owner and test alert delivery. |

Staging, the independent review, and the restoration drill require the actual deployment environment. Record the results before launch.
