# My Product

A product workspace with a static landing page, Flutter frontend scaffold, FastAPI backend scaffold, and Firebase Auth/Firestore configuration.

## Structure

```text
.
├── backend/   # Python FastAPI service
├── docs/      # PRDs and local setup notes
├── firebase/  # Firebase rules and emulator config
├── frontend/  # Flutter app scaffold
├── index.html # Static landing page
├── styles.css
└── script.js
```

## Quick start

Read [`docs/local-development.md`](docs/local-development.md) for full setup instructions.

### Static landing page

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

### Backend

```bash
npm install
python3 -m venv .venv
. .venv/bin/activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
npm run backend:dev
```

### Firebase emulators

```bash
npm run firebase:emulators
```

### Flutter frontend

```bash
cd frontend
flutter pub get
flutterfire configure --project=<your-firebase-project-id>
flutter run
```

## Requirements docs

- [`docs/simple-landing-page-prd.md`](docs/simple-landing-page-prd.md)
- [`docs/full-build-environment-prd.md`](docs/full-build-environment-prd.md)
