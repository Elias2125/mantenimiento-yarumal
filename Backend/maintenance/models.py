
import uuid

from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Asset(models.Model):
    """Activo o equipo registrado en el sistema."""

    class Criticality(models.TextChoices):
        LOW = "Baja", "Baja"
        MEDIUM = "Media", "Media"
        HIGH = "Alta", "Alta"
        CRITICAL = "Crítica", "Crítica"

    class Status(models.TextChoices):
        OPERATIONAL = "Operativo", "Operativo"
        IN_MAINTENANCE = "En Mantenimiento", "En Mantenimiento"
        OUT_OF_SERVICE = "Fuera de Servicio", "Fuera de Servicio"
        UNDER_OBSERVATION = "En Observación", "En Observación"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=150)
    category = models.CharField(max_length=100)
    brand_model = models.CharField(max_length=150)
    internal_location = models.CharField(max_length=150)

    acquisition_date = models.DateField(null=True, blank=True)
    criticality = models.CharField(
        max_length=10,
        choices=Criticality.choices,
        default=Criticality.MEDIUM,
    )
    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.OPERATIONAL,
    )

    observations = models.TextField(blank=True)
    technical_specs = models.JSONField(default=dict, blank=True)

    operational_hours_total = models.DecimalField(
        max_digits=12, decimal_places=2, default=0
    )
    downtime_hours_total = models.DecimalField(
        max_digits=12, decimal_places=2, default=0
    )
    last_maintenance_date = models.DateField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["code"]
        verbose_name = "Activo"
        verbose_name_plural = "Activos"

    def __str__(self):
        return f"{self.code} - {self.name}"


class MaintenanceEvent(models.Model):
    """Registro de una falla o intervención realizada sobre un activo."""

    class EventType(models.TextChoices):
        FAILURE = "Falla", "Falla"
        INTERVENTION = "Intervención", "Intervención"

    class Status(models.TextChoices):
        REPORTED = "Reportada", "Reportada"
        IN_DIAGNOSIS = "En Diagnóstico", "En Diagnóstico"
        RESOLVED = "Resuelta", "Resuelta"
        EXECUTED = "Ejecutada", "Ejecutada"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=30, unique=True)

    asset = models.ForeignKey(
        Asset,
        on_delete=models.PROTECT,
        related_name="events",
    )

    event_type = models.CharField(max_length=20, choices=EventType.choices)
    date = models.DateField()
    description = models.TextField()
    failure_cause = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.REPORTED,
    )
    repair_time_hours = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    technician_or_role = models.CharField(max_length=120)
    observations = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-created_at"]
        verbose_name = "Evento de mantenimiento"
        verbose_name_plural = "Eventos de mantenimiento"

    def __str__(self):
        return f"{self.code} - {self.event_type}"


class WorkOrder(models.Model):
    """Orden de trabajo asociada a un activo."""

    class MaintenanceType(models.TextChoices):
        PREVENTIVE = "Preventivo", "Preventivo"
        CORRECTIVE = "Correctivo", "Correctivo"
        CONDITION = (
            "Inspección / basada en condición",
            "Inspección / basada en condición",
        )
        INSPECTION = "Inspección", "Inspección"

    class Priority(models.TextChoices):
        LOW = "Baja", "Baja"
        MEDIUM = "Media", "Media"
        HIGH = "Alta", "Alta"
        CRITICAL = "Crítica", "Crítica"

    class Status(models.TextChoices):
        PENDING = "Pendiente", "Pendiente"
        SCHEDULED = "Programada", "Programada"
        IN_PROGRESS = "En ejecución", "En ejecución"
        COMPLETED = "Completada", "Completada"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=30, unique=True)

    asset = models.ForeignKey(
        Asset,
        on_delete=models.PROTECT,
        related_name="work_orders",
    )

    maintenance_type = models.CharField(
        max_length=50,
        choices=MaintenanceType.choices,
    )
    priority = models.CharField(max_length=10, choices=Priority.choices)
    created_at = models.DateTimeField(auto_now_add=True)
    scheduled_date = models.DateField()
    assigned_role = models.CharField(max_length=120)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    description = models.TextField()

    estimated_duration_hours = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    actual_duration_hours = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    completion_notes = models.TextField(blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Orden de trabajo"
        verbose_name_plural = "Órdenes de trabajo"

    def __str__(self):
        return f"{self.code} - {self.asset.name}"


class CriticalityAssessment(models.Model):
    """Evaluación de criticidad de un activo mediante factores ponderados."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    asset = models.ForeignKey(
        Asset,
        on_delete=models.PROTECT,
        related_name="criticality_assessments",
    )

    operational_impact = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    safety_risk = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    failure_frequency = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    downtime_consequence = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )

    score = models.DecimalField(
        max_digits=5, decimal_places=2, default=0
    )
    assessed_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-assessed_at"]
        verbose_name = "Evaluación de criticidad"
        verbose_name_plural = "Evaluaciones de criticidad"

    def calculate_score(self):
        # Pesos: impacto 35 %, seguridad 30 %,
        # consecuencia de parada 20 %, frecuencia 15 %.
        factors = (
            (self.operational_impact, 35),
            (self.safety_risk, 30),
            (self.downtime_consequence, 20),
            (self.failure_frequency, 15),
        )

        weighted_score = sum(
            ((value - 1) / 4) * weight
            for value, weight in factors
        )
        return round(weighted_score, 2)

    def save(self, *args, **kwargs):
        self.score = self.calculate_score()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Evaluación de {self.asset.code}: {self.score}"
