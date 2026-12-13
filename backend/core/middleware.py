from core.helper import API_KEY_COOKIE_NAME
from django.utils import translation

SUPPORTED_LOCALES = {"en", "zh-cn", "ja", "hi", "id", "es", "ru"}


class LocaleHeaderMiddleware:
    """Activate a validated locale header or Django locale cookie."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        requested = request.headers.get("X-Nevatal-Locale", "").strip().lower()
        if requested not in SUPPORTED_LOCALES:
            requested = request.COOKIES.get("django_language", "").strip().lower()
        if requested in SUPPORTED_LOCALES:
            translation.activate(requested)
            request.NEVATAL_LOCALE = requested
        else:
            request.NEVATAL_LOCALE = "en"
        try:
            return self.get_response(request)
        finally:
            translation.deactivate()


class CookieAuthorizationMiddleware:
    """
    Promote the encrypted api key cookie into the Authorization header.

    This keeps the existing view code working while moving the browser-side
    storage to an httpOnly cookie.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if (
            "HTTP_AUTHORIZATION" not in request.META
            and request.COOKIES.get(API_KEY_COOKIE_NAME)
        ):
            request.META["HTTP_AUTHORIZATION"] = (
                f"Bearer {request.COOKIES[API_KEY_COOKIE_NAME]}"
            )

        return self.get_response(request)
