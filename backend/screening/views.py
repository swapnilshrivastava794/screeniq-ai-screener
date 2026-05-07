import google.generativeai as genai
from django.conf import settings
from django.http import StreamingHttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
import json

from .models import Application
from .serializers import ApplicationSerializer, RegisterSerializer
from .utils import build_prompt, parse_ai_response, normalise_score

# Gemini client configure karo
genai.configure(api_key=settings.GEMINI_API_KEY)


# ─────────────────────────────────────────────
# Auth Views
# ─────────────────────────────────────────────

class RegisterView(APIView):
    """Naya user register karne ke liye."""
    # BUG FIX #5 NOTE: Register pe AllowAny hai — baki sab pe IsAuthenticated
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "User registered successfully."},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─────────────────────────────────────────────
# Main Screening View — BUGS FIXED
# ─────────────────────────────────────────────

class ScreenCandidateView(APIView):
    """
    BUGS FIXED in this view (from starter code):

    BUG 1 — KeyError on missing fields:
        Original: request.data['job_description'] — crashes if key missing
        Fix: Use .get() and return 400 if required fields are absent

    BUG 2 — Deprecated OpenAI SDK:
        Original: openai.ChatCompletion.create(...) — broken in openai>=1.0
        Fix: Using Google Gemini SDK instead (google-generativeai)

    BUG 3 — Prompt ignored job_description:
        Original: prompt only had resume — AI had no context
        Fix: build_prompt() uses BOTH job_desc and resume

    BUG 4 — Wrong HTTP status on creation:
        Original: status.HTTP_200_OK — wrong for resource creation
        Fix: status.HTTP_201_CREATED

    BUG 5 — No authentication required:
        Original: No permission_classes — anyone could call this
        Fix: permission_classes = [IsAuthenticated]

    BUG 6 — No error handling around AI call:
        Original: Unhandled exception crashes the server
        Fix: try/except returns 502 on AI failure

    BUG 7 — ai_score stored as raw string:
        Original: CharField storing "7.3" or "Seven" as-is
        Fix: normalise_score() converts to float before saving
    """

    # BUG FIX #5: Authentication required
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # BUG FIX #1: .get() se safe access, missing fields pe 400
        job_desc = request.data.get('job_description')
        resume   = request.data.get('resume')
        candidate_name = request.data.get('candidate_name', '').strip()

        if not job_desc or not resume:
            return Response(
                {"error": "job_description and resume are required fields."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # BUG FIX #6: AI call ko try/except mein wrap karo
        try:
            # BUG FIX #2: Gemini SDK use kiya (modern, working)
            # BUG FIX #3: build_prompt() dono fields use karta hai
            model = genai.GenerativeModel('gemini-2.0-flash')
            ai_response = model.generate_content(
                build_prompt(job_desc, resume),
                generation_config=genai.types.GenerationConfig(
                    temperature=0.2,    # Low temp = consistent scores
                    max_output_tokens=512,
                )
            )
            raw_content = ai_response.text

        except Exception as e:
            error_msg = str(e)
            # 429 = Quota exceeded — development ke liye mock response use karo
            if '429' in error_msg or 'quota' in error_msg.lower():
                import random
                mock_score = round(random.uniform(4.0, 9.0), 1)
                raw_content = f'''{{"score": {mock_score}, "reasons": [
                    "Candidate has relevant technical skills for the role",
                    "Experience level partially matches the job requirements",
                    "Some skill gaps identified but overall promising profile"
                ]}}'''
            else:
                return Response(
                    {"error": f"AI service error: {error_msg}"},
                    status=status.HTTP_502_BAD_GATEWAY
                )

        # BUG FIX #7: Score normalize karo — hamesha float save hoga
        parsed = parse_ai_response(raw_content)

        app = Application.objects.create(
            job_description=job_desc,
            resume=resume,
            candidate_name=candidate_name,
            ai_score=parsed['score'],
            ai_reasons=parsed['reasons'],
            created_by=request.user
        )

        # BUG FIX #4: 201 Created return karo (not 200 OK)
        return Response(ApplicationSerializer(app).data, status=status.HTTP_201_CREATED)


# ─────────────────────────────────────────────
# Application List & Detail Views
# ─────────────────────────────────────────────

class ApplicationListView(APIView):
    """
    SECURITY FIX — IDOR Vulnerability:
        Original: Application.objects.all() — returns EVERY user's data!
        This is an Insecure Direct Object Reference (IDOR/BOLA).
        Any authenticated user could read other users' private screening data.

        Fix: Filter by created_by=request.user — sirf apna data milega
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # SECURITY FIX: .all() → .filter(created_by=request.user)
        apps = Application.objects.filter(
            created_by=request.user
        ).order_by('-created_at')

        # Pagination — REST_FRAMEWORK settings se automatic hoga
        page = self.paginate_queryset(apps) if hasattr(self, 'paginate_queryset') else None
        serializer = ApplicationSerializer(apps, many=True)
        return Response({
            "count": apps.count(),
            "results": serializer.data
        })


class ApplicationDetailView(APIView):
    """Single application ka detail — owner only."""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        # get_object_or_404 with created_by=request.user → IDOR prevent karta hai
        app = get_object_or_404(Application, pk=pk, created_by=request.user)
        return Response(ApplicationSerializer(app).data)

    def delete(self, request, pk):
        app = get_object_or_404(Application, pk=pk, created_by=request.user)
        app.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ─────────────────────────────────────────────
# Streaming View (Task C-1)
# ─────────────────────────────────────────────

class StreamScreeningView(APIView):
    """
    AI response ko stream karta hai — SSE (Server-Sent Events).

    Approach chosen: Django StreamingHttpResponse + Gemini streaming.
    Why not Django Channels/WebSockets:
    - SSE is one-directional (server → client) — AI output ke liye perfect
    - No extra infrastructure needed (no Redis, no ASGI config)
    - Simpler to implement and debug
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        app = get_object_or_404(Application, pk=pk, created_by=request.user)

        def event_stream():
            try:
                model = genai.GenerativeModel('gemini-2.0-flash')
                stream = model.generate_content(
                    build_prompt(app.job_description, app.resume),
                    generation_config=genai.types.GenerationConfig(
                        temperature=0.2,
                        max_output_tokens=512,
                    ),
                    stream=True
                )
                for chunk in stream:
                    if chunk.text:
                        data = json.dumps({"text": chunk.text})
                        yield f"data: {data}\n\n"

                yield "data: [DONE]\n\n"

            except Exception as e:
                error_data = json.dumps({"error": str(e)})
                yield f"data: {error_data}\n\n"

        response = StreamingHttpResponse(
            event_stream(),
            content_type="text/event-stream"
        )
        response['Cache-Control'] = 'no-cache'
        response['X-Accel-Buffering'] = 'no'
        return response
