# Local Development Setup

This repository now contains three app surfaces:

- `frontend/` — Flutter app scaffold with Firebase Core/Auth/Firestore packages.
- `backend/` — FastAPI service with Firebase Admin initialization and a health endpoint.
- `firebase/` — Firebase emulator, Firestore, and Storage rule configuration.

## Prerequisites

Install these on your development machine:

- Python 3.11+
- Node.js 18+
- Flutter 3.24+ and Dart 3.4+
- Firebase CLI is installed locally through `npm install` in this repo.

## Install workspace tooling

```bash
npm install
python3 -m venv .venv
. .venv/bin/activate
pip install -r backend/requirements.txt
```

## Run Firebase emulators

```bash
npm run firebase:emulators
```

Emulator defaults:

- Auth: `127.0.0.1:9099`
- Firestore: `127.0.0.1:8080`
- Storage: `127.0.0.1:9199`
- Emulator UI: `127.0.0.1:4000`

## Run the backend

```bash
cp backend/.env.example backend/.env
npm run backend:dev
```

Then open <http://localhost:8000/health>.

For production Firebase access, create a Firebase service account JSON file outside source control and set `GOOGLE_APPLICATION_CREDENTIALS` to its path.

## Run the Flutter frontend

The sandbox used for this scaffold does not include the Flutter SDK, so platform files were not generated here. On a machine with Flutter installed:

```bash
cd frontend
flutter pub get
flutterfire configure --project=<your-firebase-project-id>
flutter run
```

`flutterfire configure` should replace `lib/firebase_options.dart` with real Firebase project values.

## Test

```bash
npm run backend:test
cd frontend && flutter test
```

## Firebase project setup checklist

1. Create a Firebase project in the Firebase Console.
2. Enable Authentication providers required by the product.
3. Create a Firestore database.
4. Install FlutterFire CLI if needed: `dart pub global activate flutterfire_cli`.
5. Run `flutterfire configure --project=<your-firebase-project-id>` from `frontend/`.
6. Keep service account credentials out of git.
