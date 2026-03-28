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
import os
import hashlib
from django.conf import settings

# ================= COMMON FUNCTIONS =================
def generate_hash(data):
    return hashlib.md5(data).hexdigest()

def save_file(file):
    upload_path = os.path.join(settings.MEDIA_ROOT, 'uploads', file.name)

    os.makedirs(os.path.dirname(upload_path), exist_ok=True)

    with open(upload_path, 'wb+') as destination:
        for chunk in file.chunks():
            destination.write(chunk)

    return f"/media/uploads/{file.name}"

# ================= TEXT =================
@api_view(['POST'])
def analyze_text(request):
    text = request.data.get('text')

    if not text:
        return Response({"error": "Text is required"}, status=400)

    user_name = "User_1"

    result = analyze_text_content(text)
    decision = make_decision(result['score'])
    reason = get_reason(result['label'], decision)

    content_hash = generate_hash(text.encode())
    count = History.objects.filter(content_hash=content_hash).count() + 1

    History.objects.create(
        content_type="Text",
        status=decision,
        confidence=result["score"] * 100,
        label=reason,
        user_name=user_name,
        text_content=text,
        content_hash=content_hash,
        upload_count=count
    )

    return Response({
        "content_type": "Text",
        "status": decision,
        "label": reason,
        "confidence_score": result["score"],
        "user": user_name,
        "upload_count": count
    })

# ================= IMAGE =================
@api_view(['POST'])
def analyze_image(request):
    if 'image' not in request.FILES:
        return Response({"error": "Image is required"}, status=400)

    try:
        user_name = "User_1"
        image_file = request.FILES.get('image')

        file_bytes = image_file.read()
        content_hash = generate_hash(file_bytes)

        image_file.seek(0)
        file_path = save_file(image_file)

        image = Image.open(image_file).convert("RGB")

        result = analyze_image_content(image)
        analysis = evaluate_image(result)

        count = History.objects.filter(content_hash=content_hash).count() + 1

        History.objects.create(
            content_type="Image",
            status=analysis["nudity"]["status"] + "/" + analysis["violence"]["status"],
            confidence=max(
                analysis["nudity"]["confidence_score"],
                analysis["violence"]["confidence_score"]
            ),
            label=analysis["nudity"]["label"] + ", " + analysis["violence"]["label"],
            user_name=user_name,
            file_path=file_path,
            content_hash=content_hash,
            upload_count=count
        )

        return Response({
            "content_type": "Image",
            "nudity": analysis["nudity"],
            "violence": analysis["violence"],
            "user": user_name,
            "upload_count": count
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)

# ================= VIDEO =================
@api_view(['POST'])
def analyze_video(request):
    if 'video' not in request.FILES:
        return Response({"error": "Video is required"}, status=400)

    try:
        user_name = "User_1"
        video_file = request.FILES.get('video')

        file_bytes = video_file.read()
        content_hash = generate_hash(file_bytes)

        video_file.seek(0)
        file_path = save_file(video_file)

        # TEMP FILE FOR PROCESSING
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as temp_video:
            for chunk in video_file.chunks():
                temp_video.write(chunk)
            temp_video_path = temp_video.name

        frame_results = analyze_video_content(temp_video_path)

        if not frame_results:
            return Response({"error": "No frames extracted"}, status=400)

        analysis = evaluate_video(frame_results)

        count = History.objects.filter(content_hash=content_hash).count() + 1

        History.objects.create(
            content_type="Video",
            status=analysis["nudity"]["status"] + "/" + analysis["violence"]["status"],
            confidence=max(
                analysis["nudity"]["confidence_score"],
                analysis["violence"]["confidence_score"]
            ),
            label=analysis["nudity"]["label"] + ", " + analysis["violence"]["label"],
            user_name=user_name,
            file_path=file_path,
            content_hash=content_hash,
            upload_count=count
        )

        return Response({
            "content_type": "Video",
            "total_frames_analyzed": len(frame_results),
            "nudity": analysis["nudity"],
            "violence": analysis["violence"],
            "user": user_name,
            "upload_count": count
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)

# ================= HISTORY =================
from django.utils.timezone import localtime


@api_view(['GET'])
def get_history(request):
    data = History.objects.all().order_by('-created_at')[:20]

    result = []
    for item in data:

        # 🔥 FORCE IST using localtime (correct way)
        ist_time = localtime(item.created_at)

        print("RAW:", item.created_at)
        print("IST:", ist_time)

        result.append({
            "type": item.content_type,
            "status": item.status,
            "confidence": item.confidence,
            "label": item.label,

            # ✅ FINAL FORMAT
            "time": ist_time.strftime("%d/%b/%Y %H:%M:%S"),

            "user": item.user_name,
            "text": item.text_content,
            "file": item.file_path
        })
    return Response(result)

@api_view(['DELETE'])
def clear_history(request):
    History.objects.all().delete()
    return Response({"message": "History cleared successfully"})