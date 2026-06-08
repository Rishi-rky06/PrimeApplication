from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    """Allows access only to users with the 'admin' role."""

    message = "You must be an administrator to perform this action."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_admin
        )


class IsAdminOrReadOnly(BasePermission):
    """
    Admins get full CRUD access.
    Authenticated regular users get read-only (safe methods) access.
    """

    message = "Only administrators can modify resources."

    SAFE_METHODS = ("GET", "HEAD", "OPTIONS")

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in self.SAFE_METHODS:
            return True
        return request.user.is_admin
