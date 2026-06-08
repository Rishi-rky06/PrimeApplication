from django.db.models import Q
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.generics import get_object_or_404
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiResponse

from apps.users.permissions import IsAdminOrReadOnly
from common.pagination import StandardResultsPagination
from common.responses import success_response, error_response
from .models import Product
from .serializers import ProductSerializer, ProductWriteSerializer, ProductListSerializer

ALLOWED_ORDERINGS = {"name", "price", "stock", "created_at", "-name", "-price", "-stock", "-created_at"}


@extend_schema(tags=["Products"])
class ProductListCreateView(APIView):
    permission_classes = [IsAdminOrReadOnly]

    def _get_filtered_queryset(self, request):
        queryset = Product.objects.select_related("created_by").all()

        search = request.query_params.get("search")
        if search:
            queryset = queryset.filter(Q(name__icontains=search) | Q(description__icontains=search))

        min_price = request.query_params.get("min_price")
        max_price = request.query_params.get("max_price")
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        if request.query_params.get("in_stock", "").lower() == "true":
            queryset = queryset.filter(stock__gt=0)

        ordering = request.query_params.get("ordering", "-created_at")
        if ordering in ALLOWED_ORDERINGS:
            queryset = queryset.order_by(ordering)

        return queryset

    @extend_schema(
        summary="List all products",
        parameters=[
            OpenApiParameter("search", str, description="Search by name or description"),
            OpenApiParameter("min_price", float, description="Filter by minimum price"),
            OpenApiParameter("max_price", float, description="Filter by maximum price"),
            OpenApiParameter("in_stock", bool, description="Show only in-stock products"),
            OpenApiParameter("ordering", str, description="Order by: name, price, stock, created_at (prefix - for desc)"),
            OpenApiParameter("page", int, description="Page number"),
            OpenApiParameter("page_size", int, description="Results per page (max 100)"),
        ],
        responses={200: ProductListSerializer(many=True)},
    )
    def get(self, request):
        queryset = self._get_filtered_queryset(request)
        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = ProductListSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    @extend_schema(
        summary="Create a new product (Admin only)",
        request=ProductWriteSerializer,
        responses={
            201: ProductSerializer,
            400: OpenApiResponse(description="Validation error."),
            403: OpenApiResponse(description="Admin access required."),
        },
    )
    def post(self, request):
        serializer = ProductWriteSerializer(data=request.data)
        if not serializer.is_valid():
            return error_response(
                message="Product creation failed.",
                errors=serializer.errors,
                status_code=status.HTTP_400_BAD_REQUEST,
            )
        product = serializer.save(created_by=request.user)
        return success_response(
            data=ProductSerializer(product).data,
            message="Product created successfully.",
            status_code=status.HTTP_201_CREATED,
        )


@extend_schema(tags=["Products"])
class ProductDetailView(APIView):
    permission_classes = [IsAdminOrReadOnly]

    def _get_product(self, pk):
        return get_object_or_404(Product, pk=pk)

    @extend_schema(
        summary="Retrieve a product by ID",
        responses={
            200: ProductSerializer,
            404: OpenApiResponse(description="Product not found."),
        },
    )
    def get(self, request, pk):
        product = self._get_product(pk)
        return success_response(
            data=ProductSerializer(product).data,
            message="Product retrieved.",
        )

    @extend_schema(
        summary="Update a product (Admin only)",
        request=ProductWriteSerializer,
        responses={
            200: ProductSerializer,
            400: OpenApiResponse(description="Validation error."),
            403: OpenApiResponse(description="Admin access required."),
            404: OpenApiResponse(description="Product not found."),
        },
    )
    def put(self, request, pk):
        product = self._get_product(pk)
        serializer = ProductWriteSerializer(product, data=request.data)
        if not serializer.is_valid():
            return error_response(
                message="Product update failed.",
                errors=serializer.errors,
                status_code=status.HTTP_400_BAD_REQUEST,
            )
        serializer.save()
        return success_response(
            data=ProductSerializer(product).data,
            message="Product updated.",
        )

    @extend_schema(
        summary="Partially update a product (Admin only)",
        request=ProductWriteSerializer,
        responses={
            200: ProductSerializer,
            400: OpenApiResponse(description="Validation error."),
        },
    )
    def patch(self, request, pk):
        product = self._get_product(pk)
        serializer = ProductWriteSerializer(product, data=request.data, partial=True)
        if not serializer.is_valid():
            return error_response(
                message="Product update failed.",
                errors=serializer.errors,
                status_code=status.HTTP_400_BAD_REQUEST,
            )
        serializer.save()
        return success_response(
            data=ProductSerializer(product).data,
            message="Product updated.",
        )

    @extend_schema(
        summary="Soft-delete a product (Admin only)",
        responses={
            200: OpenApiResponse(description="Product deleted."),
            403: OpenApiResponse(description="Admin access required."),
            404: OpenApiResponse(description="Product not found."),
        },
    )
    def delete(self, request, pk):
        product = self._get_product(pk)
        product.soft_delete()
        return success_response(message="Product deleted successfully.")
