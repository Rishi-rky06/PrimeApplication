from rest_framework.views import exception_handler
from rest_framework.exceptions import ValidationError, AuthenticationFailed, NotAuthenticated
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Wraps DRF's default exception handler to return a consistent envelope:
    {
        "success": false,
        "message": "<human-readable summary>",
        "errors": { ... }   # only present when there are field-level details
    }
    """
    response = exception_handler(exc, context)

    if response is None:
        return response

    status_code = response.status_code
    data = response.data

    if isinstance(exc, ValidationError):
        message = "Validation failed."
        errors = _flatten_errors(data)
        response.data = {"success": False, "message": message, "errors": errors}

    elif isinstance(exc, (AuthenticationFailed, NotAuthenticated)):
        message = _extract_detail(data) or "Authentication credentials were not provided."
        response.data = {"success": False, "message": message}

    elif status_code == status.HTTP_403_FORBIDDEN:
        message = _extract_detail(data) or "You do not have permission to perform this action."
        response.data = {"success": False, "message": message}

    elif status_code == status.HTTP_404_NOT_FOUND:
        message = _extract_detail(data) or "The requested resource was not found."
        response.data = {"success": False, "message": message}

    elif status_code == status.HTTP_405_METHOD_NOT_ALLOWED:
        message = _extract_detail(data) or "Method not allowed."
        response.data = {"success": False, "message": message}

    else:
        message = _extract_detail(data) or "An unexpected error occurred."
        response.data = {"success": False, "message": message}

    return response


def _extract_detail(data):
    if isinstance(data, dict):
        detail = data.get("detail", "")
        return str(detail) if detail else None
    if isinstance(data, list) and data:
        return str(data[0])
    return str(data) if data else None


def _flatten_errors(data):
    """Convert DRF's nested error structure into a flat field→[messages] dict."""
    if isinstance(data, dict):
        flattened = {}
        for field, messages in data.items():
            if isinstance(messages, list):
                flattened[field] = [str(m) for m in messages]
            elif isinstance(messages, dict):
                flattened[field] = _flatten_errors(messages)
            else:
                flattened[field] = [str(messages)]
        return flattened
    if isinstance(data, list):
        return {"non_field_errors": [str(m) for m in data]}
    return {"detail": [str(data)]}
