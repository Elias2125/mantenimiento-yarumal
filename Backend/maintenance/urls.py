
from rest_framework.routers import DefaultRouter

from .views import (
    AssetViewSet,
    CriticalityAssessmentViewSet,
    MaintenanceEventViewSet,
    WorkOrderViewSet,
)

router = DefaultRouter()

router.register("assets", AssetViewSet, basename="asset")
router.register(
    "criticality-assessments",
    CriticalityAssessmentViewSet,
    basename="criticality-assessment"
)
router.register(
    "maintenance-events",
    MaintenanceEventViewSet,
    basename="maintenance-event"
)
router.register("work-orders", WorkOrderViewSet, basename="work-order")

urlpatterns = router.urls
