from rest_framework import serializers

from bookings.models import Booking, Payment
from django.db import transaction


from stations.models import Trip, Route
from operators.models import BusFeature, Bus, Driver


class BusFeatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusFeature
        fields = ['id', 'feature']

class BusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bus
        fields = ['id', 'plate_number', 'capacity']


class DriverSerializer(serializers.ModelSerializer):
    class Meta:
        model = Driver
        fields = ['id', 'phone', 'address',]