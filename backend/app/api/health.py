from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings

router = APIRouter(tags=["health"])


@router.get("/health")
def health(settings: Settings = Depends(get_settings)) -> dict[str, str | bool]:
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.environment,
        "firebaseProjectId": settings.firebase_project_id,
        "firebaseEmulators": settings.uses_firebase_emulators,
    }
