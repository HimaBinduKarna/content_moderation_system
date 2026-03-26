from transformers import pipeline

# load model once
classifier = pipeline("text-classification", model="unitary/toxic-bert")

def analyze_text_content(text):
    result = classifier(text)[0]

    return {
        "label": result['label'],
        "score": float(result['score'])
    }