from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .utils.text_model import analyze_text_content
from .utils.decision_engine import make_decision, get_reason, evaluate_image, evaluate_video
from .utils.video_model import analyze_video_content
from .utils.image_model import analyze_image_content
from .models import History
from PIL import Image
import tempfile

@api_view(['POST'])
def analyze_text(request):
    text = request.data.get('text')

    if not text:
        return Response({"error": "Text is required"}, status=400)

    result = analyze_text_content(text)
    decision = make_decision(result['score'])
    reason = get_reason(result['label'], decision)

    History.objects.create(
    content_type="Text",
    status=decision,
    confidence=result["score"] * 100,
    label=reason
    )

    return Response({
        "content_type": "Text Comment",
        "status": decision,
        "reason": reason,
        "confidence_score": result["score"]
    })
    
# Create your views here.

@api_view(['POST'])
def analyze_image(request):
    if 'image' not in request.FILES:
        return Response({"error": "Image is required"}, status=400)

    try:
        image_file = request.FILES.get('image')
        image = Image.open(image_file).convert("RGB")

        result = analyze_image_content(image)
        analysis = evaluate_image(result)

        History.objects.create(
        content_type="Image",
        status=analysis["nudity"]["status"] + "/" + analysis["violence"]["status"],
        confidence=max(
            analysis["nudity"]["confidence_score"],
            analysis["violence"]["confidence_score"]
        ),
        label=analysis["nudity"]["label"] + ", " + analysis["violence"]["label"]
    )

        return Response({
            "content_type": "Image",
            "nudity": analysis["nudity"],
            "violence": analysis["violence"]
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(['POST'])
def analyze_video(request):
    if 'video' not in request.FILES:
        return Response({"error": "Video is required"}, status=400)

    try:
        video_file = request.FILES.get('video')

        # Save temp video file
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as temp_video:
            for chunk in video_file.chunks():
                temp_video.write(chunk)

            temp_video_path = temp_video.name

        # Analyze video
        frame_results = analyze_video_content(temp_video_path)

        if not frame_results:
            return Response({"error": "No frames extracted"}, status=400)

        analysis = evaluate_video(frame_results)

        History.objects.create(
            content_type="Video",
            status=analysis["nudity"]["status"] + "/" + analysis["violence"]["status"],
            confidence=max(
                analysis["nudity"]["confidence_score"],
                analysis["violence"]["confidence_score"]
            ),
            label=analysis["nudity"]["label"] + ", " + analysis["violence"]["label"]
        )

        return Response({
            "content_type": "Video",
            "total_frames_analyzed": len(frame_results),
            "nudity": analysis["nudity"],
            "violence": analysis["violence"]
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(['GET'])
def get_history(request):
    data = History.objects.all().order_by('-created_at')[:20]

    result = []
    for item in data:
        result.append({
            "type": item.content_type,
            "status": item.status,
            "confidence": item.confidence,
            "label": item.label,
            "time": item.created_at.strftime("%H:%M:%S")
        })

    return Response(result)

@api_view(['DELETE'])
def clear_history(request):
    try:
        from .models import History
        History.objects.all().delete()
        return Response({"message": "History cleared successfully"})
    except Exception as e:
        return Response({"error": str(e)}, status=500)