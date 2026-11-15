
from rest_framework import serializers

from .models import (
    Asset,
    CriticalityAssessment,
    MaintenanceEvent,
    WorkOrder,
)


class AssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Asset
        fields = "__all__"


class CriticalityAssessmentSerializer(serializers.ModelSerializer):
    score = serializers.DecimalField(
        max_digits=5,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = CriticalityAssessment
        fields = "__all__"

    def validate(self, attrs):
        factors = [
            "operational_impact",
            "safety_risk",
            "failure_frequency",
            "downtime_consequence",
        ]

        for factor in factors:
            value = attrs.get(
                factor,
                getattr(self.instance, factor, None) if self.instance else None
            )

            if value is not None and not 1 <= value <= 5:
                raise serializers.ValidationError({
                    factor: "El valor debe estar entre 1 y 5."
                })

        return attrs


class MaintenanceEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaintenanceEvent
        fields = "__all__"


class WorkOrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkOrder
        fields = "__all__"
