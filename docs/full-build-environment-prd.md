# PRD: Full Build Environment Scaffold

## Overview
Set up the repository as a reviewable monorepo with a Flutter frontend, a Python FastAPI backend, and Firebase Auth + Firestore configuration. The goal is to provide a clean foundation that can run locally, connect to Firebase, and be expanded into product features without locking the project into premature implementation details.

## Goals
- Organize the codebase into clear frontend, backend, and Firebase configuration areas.
- Scaffold a Flutter app that is ready to connect to Firebase Auth and Firestore.
- Scaffold a FastAPI backend with health checks, settings management, and Firebase Admin initialization.
- Add Firebase emulator configuration for Auth, Firestore, Functions placeholder, and UI.
- Document local setup and environment variables.
- Add minimal automated checks that prove the backend scaffold imports and responds successfully.

## Non-goals
- Provisioning a real Firebase project or storing service account credentials in the repo.
- Implementing production login flows, product-specific screens, or database schemas.
- Generating platform-specific Flutter folders that require the Flutter SDK to be installed in this sandbox.
- Deploying to Firebase Hosting, Cloud Run, or another production environment.

## Users
- Developers setting up the product locally.
- Reviewers validating the architecture before product-specific implementation begins.

## Repository Structure
```text
repo/
  frontend/       # Flutter application source and dependency manifest
  backend/        # FastAPI service, requirements, tests, and environment template
  firebase/       # Firestore and storage security rules
  docs/           # PRDs and setup documentation
```

## Functional Requirements
### Flutter frontend
- Include `pubspec.yaml` with Flutter, Firebase Core, Firebase Auth, Cloud Firestore, and basic lint dependencies.
- Include a minimal `lib/main.dart` app shell that initializes Firebase and renders a simple landing/home screen.
- Include a placeholder `lib/firebase_options.dart` that makes it explicit where generated Firebase options should go.
- Include a widget test scaffold.

### FastAPI backend
- Include `requirements.txt` for FastAPI, Uvicorn, Firebase Admin, Pydantic settings, and tests.
- Expose `/health` with basic service status.
- Load configuration from environment variables / `.env`.
- Initialize Firebase Admin only when credentials or emulator settings are available.
- Include tests for the health endpoint.

### Firebase
- Include `firebase.json` configured for Auth and Firestore emulators.
- Include Firestore indexes and security rules suitable for local development.
- Include storage rules placeholder.
- Include documentation for connecting a real Firebase project and generating Flutter options.

## Success Criteria
- Backend dependencies install in a local virtual environment.
- Backend tests pass.
- Firebase CLI dependency is available through npm scripts.
- Repository includes no secrets or generated dependency folders.
- Documentation explains what was scaffolded and what needs real Firebase credentials/project IDs later.
