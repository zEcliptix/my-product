import os
from pathlib import Path

import firebase_admin
from firebase_admin import credentials

from app.core.config import Settings


def initialize_firebase(settings: Settings) -> firebase_admin.App:
    """Initialize Firebase Admin once for production credentials or local emulators."""
    if firebase_admin._apps:
        return firebase_admin.get_app()

    options = {"projectId": settings.firebase_project_id}
    credential_path = settings.google_application_credentials

    if credential_path and Path(credential_path).exists():
        return firebase_admin.initialize_app(
            credentials.Certificate(credential_path),
            options=options,
        )

    if settings.firebase_auth_emulator_host:
        os.environ["FIREBASE_AUTH_EMULATOR_HOST"] = settings.firebase_auth_emulator_host

    if settings.firestore_emulator_host:
        os.environ["FIRESTORE_EMULATOR_HOST"] = settings.firestore_emulator_host

    return firebase_admin.initialize_app(options=options)
