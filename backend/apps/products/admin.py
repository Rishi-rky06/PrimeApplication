from django.contrib import admin
from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "price", "stock", "created_by", "is_deleted", "created_at"]
    list_filter = ["is_deleted", "created_at"]
    search_fields = ["name", "description"]
    readonly_fields = ["created_at", "updated_at", "deleted_at"]
    ordering = ["-created_at"]

    def get_queryset(self, request):
        return Product.all_objects.all()
