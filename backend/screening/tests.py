from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from .models import Application
from .utils import normalise_score
from unittest.mock import patch

class ScreenIQTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user1 = User.objects.create_user(username='hr1', password='password123')
        self.user2 = User.objects.create_user(username='hr2', password='password123')
        
        # Application created by User 1
        self.app1 = Application.objects.create(
            candidate_name="Test Candidate",
            job_description="Job Desc",
            resume="Resume Text",
            ai_score=8.5,
            ai_reasons=["Reason 1"],
            created_by=self.user1
        )

    # TEST 1: Security (IDOR) Protection
    def test_idor_protection(self):
        """User should NOT be able to see applications created by others."""
        self.client.force_authenticate(user=self.user2)
        response = self.client.get(f'/api/applications/{self.app1.id}/')
        # Should return 404 because User 2 doesn't own this application
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    # TEST 2: Score Normalisation Logic
    def test_score_normalisation(self):
        """Logic should handle words, strings, and decimals correctly."""
        self.assertEqual(normalise_score("Seven"), 7.0)
        self.assertEqual(normalise_score("8.3"), 8.3)
        self.assertEqual(normalise_score("Score is 9"), 9.0)
        self.assertEqual(normalise_score("invalid"), 0.0)

    # TEST 3: Screening API Flow (Mocked AI)
    @patch('google.generativeai.GenerativeModel.generate_content')
    def test_screening_api_flow(self, mock_ai):
        """Complete flow from request to database saving."""
        # Mocking Gemini response
        class MockResponse:
            text = '{"score": 9.2, "reasons": ["Good match", "Skills match", "Experienced"]}'
        
        mock_ai.return_value = MockResponse()
        
        self.client.force_authenticate(user=self.user1)
        data = {
            "candidate_name": "New Candidate",
            "job_description": "React Developer",
            "resume": "Experienced React dev"
        }
        response = self.client.post('/api/screen/', data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['candidate_name'], "New Candidate")
        self.assertEqual(float(response.data['ai_score']), 9.2)
        
        # Verify it's saved in DB with correct owner
        app = Application.objects.get(candidate_name="New Candidate")
        self.assertEqual(app.created_by, self.user1)
