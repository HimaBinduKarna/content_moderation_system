def make_decision(score):
    if score < 0.5:
        return "Approved"
    elif score < 0.8:
        return "Review"
    else:
        return "Blocked"

def get_reason(label, decision):
    if decision == "Approved":
        return "Safe Content"

    mapping = {
        "toxic": "Abusive Language",
        "insult": "Offensive Content",
        "obscene": "Inappropriate Language",
        "threat": "Threatening Content",
        "identity_hate": "Hate Speech"
    }
    return mapping.get(label, "Flagged Content")

def evaluate_image(result):
    nsfw_score = result["nsfw_score"]
    nsfw_label = result["nsfw_label"].lower()

    violence_label = result["violence_label"].lower()
    violence_score = result["violence_score"]

    # ---------- Nudity ----------
    if nsfw_score > 0.6:
        nudity_status = "Rejected"
    else:
        nudity_status = "Approved"

    # Optional: refine label
    if nsfw_score > 0.8:
        nudity_label = "explicit"
    elif nsfw_score > 0.4:
        nudity_label = "suggestive"
    else:
        nudity_label = "safe"

    # ---------- Violence ----------
    violence_keywords = ["violence", "blood", "injury", "fight", "weapon"]

    if violence_label in violence_keywords and violence_score > 0.5:
        violence_status = "Rejected"
    else:
        violence_status = "Approved"

    return {
        "nudity": {
            "status": nudity_status,
            "confidence_score": round(nsfw_score * 100, 2),
            "label": nudity_label   # ✅ NEW
        },
        "violence": {
            "status": violence_status,
            "confidence_score": round(violence_score * 100, 2),
            "label": violence_label
        }
    }

def evaluate_video(frame_results):
    max_nsfw = 0
    max_violence = 0
    final_violence_label = "safe"

    for result in frame_results:
        # Track max scores
        if result["nsfw_score"] > max_nsfw:
            max_nsfw = result["nsfw_score"]

        if result["violence_score"] > max_violence:
            max_violence = result["violence_score"]
            final_violence_label = result["violence_label"]

    # Now reuse same logic as image
    aggregated_result = {
        "nsfw_score": max_nsfw,
        "nsfw_label": "nsfw" if max_nsfw > 0.6 else "sfw",
        "violence_label": final_violence_label,
        "violence_score": max_violence
    }

    return evaluate_image(aggregated_result)