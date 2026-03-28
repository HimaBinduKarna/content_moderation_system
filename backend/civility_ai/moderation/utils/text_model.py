from transformers import pipeline
from deep_translator import GoogleTranslator

classifier = pipeline("text-classification", model="unitary/toxic-bert")

def translate_to_english(text):
    try:
        return GoogleTranslator(source='auto', target='en').translate(text)
    except:
        return text  # fallback

def analyze_text_content(text):
    translated_text = translate_to_english(text)

    result = classifier(translated_text)[0]

    return {
        "label": result['label'],
        "score": float(result['score'])
    }