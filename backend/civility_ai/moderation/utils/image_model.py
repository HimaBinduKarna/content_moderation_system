from transformers import pipeline

# NSFW detection model
nsfw_classifier = pipeline(
    "image-classification",
    model="Falconsai/nsfw_image_detection"
)

# CLIP model for violence detection
clip_classifier = pipeline(
    "zero-shot-image-classification",
    model="openai/clip-vit-base-patch32"
)


def analyze_image_content(image):
    # ---------- NSFW DETECTION ----------
    nsfw_results = nsfw_classifier(image)

    nsfw_score = 0.0
    nsfw_label = "sfw"   # default

    for item in nsfw_results:
        if item["label"].lower() == "nsfw":
            nsfw_score = float(item["score"])
            nsfw_label = "nsfw"
        elif item["label"].lower() == "sfw":
            nsfw_label = "sfw"

    # ---------- VIOLENCE DETECTION ----------
    labels = [
        "violence",
        "blood",
        "injury",
        "fight",
        "weapon",
        "safe content"
    ]

    clip_results = clip_classifier(image, candidate_labels=labels)

    top_label = clip_results[0]["label"]
    top_score = float(clip_results[0]["score"])

    return {
        "nsfw_score": nsfw_score,
        "nsfw_label": nsfw_label,   # ✅ NEW
        "violence_label": top_label,
        "violence_score": top_score
    }