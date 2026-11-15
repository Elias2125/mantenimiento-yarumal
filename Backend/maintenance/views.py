
from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import (
    Asset,
    CriticalityAssessment,
    MaintenanceEvent,
    WorkOrder,
)

from .serializers import (
    AssetSerializer,
    CriticalityAssessmentSerializer,
    MaintenanceEventSerializer,
    WorkOrderSerializer,
)


# Acceso temporal para pruebas locales.
# Antes de publicar el sistema se implementará autenticación
# y control de permisos por usuario.


class AssetViewSet(viewsets.ModelViewSet):
    queryset = Asset.objects.all()
    serializer_class = AssetSerializer
    permission_classes = [AllowAny]


class CriticalityAssessmentViewSet(viewsets.ModelViewSet):
    queryset = CriticalityAssessment.objects.select_related("asset").all()
    serializer_class = CriticalityAssessmentSerializer
    permission_classes = [AllowAny]


class MaintenanceEventViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceEvent.objects.select_related("asset").all()
    serializer_class = MaintenanceEventSerializer
    permission_classes = [AllowAny]


class WorkOrderViewSet(viewsets.ModelViewSet):
    queryset = WorkOrder.objects.select_related("asset").all()
    serializer_class = WorkOrderSerializer
    permission_classes = [AllowAny]
