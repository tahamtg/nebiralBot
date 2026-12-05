from rest_framework import serializers
from .models import User, Conversation, Messages

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = "__all__"
        extra_kwargs = {"password": {"write_only": True}}

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class ConversationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Conversation
        fields = "__all__"
        read_only_fields = ["created_conversation"]

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Messages,
        fields = "__all__",
        read_only_fields = ["created_at"]