from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Application


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password')

    def create(self, validated_data):
        # Password ko hash karke save karo — plain text nahi
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user


class ApplicationSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(
        source='created_by.username', read_only=True
    )

    class Meta:
        model = Application
        fields = (
            'id',
            'candidate_name',
            'job_description',
            'resume',
            'ai_score',
            'ai_reasons',
            'created_by_username',
            'created_at',
        )
        # Yeh fields user directly set nahi kar sakta — server set karta hai
        read_only_fields = ('id', 'ai_score', 'ai_reasons', 'created_by_username', 'created_at')
