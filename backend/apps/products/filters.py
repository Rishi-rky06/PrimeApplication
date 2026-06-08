import django_filters
from .models import Product


class ProductFilter(django_filters.FilterSet):
    name = django_filters.CharFilter(lookup_expr="icontains", label="Name contains")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte", label="Min price")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte", label="Max price")
    min_stock = django_filters.NumberFilter(field_name="stock", lookup_expr="gte", label="Min stock")
    in_stock = django_filters.BooleanFilter(method="filter_in_stock", label="In stock only")

    class Meta:
        model = Product
        fields = ["name", "min_price", "max_price", "min_stock", "in_stock"]

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(stock__gt=0)
        return queryset.filter(stock=0)
