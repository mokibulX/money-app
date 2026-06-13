# Firebase Sync Setup

To make one email/password account sync across all phones:

1. Create or open a Firebase project.
2. Enable Authentication > Sign-in method > Email/Password.
3. Enable Firestore Database.
4. Add your web app Firebase config to `.env` using the keys from `.env.example`.
5. Rebuild the mobile app with `npm run mobile:build`, then build the APK from `android`.

Use these Firestore rules for per-account private data:

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /transactions/{transactionId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```
