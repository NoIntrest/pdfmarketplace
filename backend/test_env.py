from app.core.config import settings
print(f"ID length: {len(settings.RAZORPAY_KEY_ID)} '{settings.RAZORPAY_KEY_ID}'")
print(f"SECRET length: {len(settings.RAZORPAY_KEY_SECRET)} '{settings.RAZORPAY_KEY_SECRET}'")
