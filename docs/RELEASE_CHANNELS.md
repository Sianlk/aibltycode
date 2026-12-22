# AIBLTY release checklist
This repository contains the core curriculum, Practice Lab, Skills Workbench, web app, Android project and iOS project. It does not contain private course files, production records, secrets or a signing certificate.

## Verification
Use Node 22. On a clean checkout: npm ci, then npm run verify. The client app output is dist/. Workbench inputs are checked locally; the Practice Lab can run bounded examples on synthetic data, not on live systems.

## Web
Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to the public client values for the owner-controlled backend. Set AIBLTY_EXPECTED_BACKEND_ORIGIN to the separately verified HTTPS origin. Enable VITE_PRACTICE_HUB_ENABLED only after staging checks. Run node scripts/check-release-runtime.mjs, then npm run build. Upload dist/ to an isolated Hostinger staging web root first. Confirm HTTPS for the exact hostnames, SPA fallback for direct links, login/recovery, storage permissions, logout/account switching and billing sandbox. Keep a known-good rollback. Do not point the live domain at staging until these checks pass.

## Android
Package ID: com.aibltycode.app. Use JDK 21 and Android SDK 36. The Mobile Release workflow defaults to build-only. An upload requires the existing application signing configuration, the Play service-account permission and an explicit publish choice. Do not create a replacement application or key for an existing listing. Verify the bundle version is above the last uploaded version before uploading. Closed-test production eligibility is separate from building a bundle.

## iOS
Open ios/App/App.xcodeproj in Xcode 26 or later with iOS SDK 26 or later. Run npm run build:ios before building. Use the existing application identifier com.aibltycode.app, the owner's Apple developer team, and a current distribution profile. The GitHub workflow checks the Release simulator build only. A signed archive, App Store Connect metadata, privacy and age-rating review, and TestFlight or submission are separate steps. The privacy manifest is included as an Xcode target resource; check it against actual service behaviour before submission.

No publish, DNS change, purchase, or store upload happens from a review branch.
