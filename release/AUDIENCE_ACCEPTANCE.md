# Separate audience release checks

- Build the account-enabled app with `npm run build`. Build Number Island with
  `npm run build:kids`. Do not put the Kids output inside the adult PWA origin,
  its service-worker scope, or an adult authenticated hostname.
- Standalone Kids has 12 original maths puzzles and no adult login, chat, links,
  purchases, persistent progress, or network API access. This is not full maths
  coverage. Deploy the two local assets and entry page only, to a distinct HTTPS
  origin, after checking cookies (including parent-domain cookies), CDN and proxy
  logs, response policies and any third-party injection.
- Adult sign-up now asks for 18+ confirmation and creates only the adult mode
  in this UI. This is self-declaration, not age assurance or a server restriction.
  Existing accounts and routes are unchanged. Hold launch until the actual sign-up
  API, existing account treatment, session scopes and tutor/social/billing age
  protections are reviewed and tested against the intended audience. Do not imply
  verified parental controls, consent, or store eligibility.
- Before publishing, repeat the Kids browser checks from a clean profile and
  after an adult sign-in, dashboard visit, service-worker cache warmup and sign-out
  on the same device. Confirm no adult session/cookies, requests or cached personal
  responses on Kids. Review actual web and native listings, disclosures, ratings,
  privacy by audience, analytics/SDKs, and local policy requirements. Do not use
  real child accounts for QA. This change does not publish either artifact.
