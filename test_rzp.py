import razorpay
try:
    client = razorpay.Client(auth=("", ""))
    order = client.order.create({"amount": 100, "currency": "INR"})
    print("Success:", order)
except Exception as e:
    print("Exception:", type(e).__name__, str(e))
