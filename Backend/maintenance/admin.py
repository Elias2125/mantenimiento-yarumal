from django.contrib import admin
from .models import Asset, MaintenanceEvent, WorkOrder, CriticalityAssessment


@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "category", "criticality", "status")
    search_fields = ("code", "name", "brand_model")
    list_filter = ("criticality", "status", "category")


@admin.register(MaintenanceEvent)
class MaintenanceEventAdmin(admin.ModelAdmin):
    list_display = ("code", "asset", "event_type", "date", "status")
    search_fields = ("code", "asset__code", "description")
    list_filter = ("event_type", "status", "date")


@admin.register(WorkOrder)
class WorkOrderAdmin(admin.ModelAdmin):
    list_display = ("code", "asset", "maintenance_type", "priority", "status")
    search_fields = ("code", "asset__code", "description")
    list_filter = ("maintenance_type", "priority", "status")


@admin.register(CriticalityAssessment)
class CriticalityAssessmentAdmin(admin.ModelAdmin):
    list_display = ("asset", "score", "assessed_at")
    search_fields = ("asset__code", "asset__name")