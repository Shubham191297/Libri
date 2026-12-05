
import os
import smtplib

from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_APP_PASSWORD = os.getenv("SMTP_APP_PASSWORD")
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))


def send_email_with_invoice(
    recipient_email,
    order_id,
    total_amount,
    pdf_buffer
):
    if not SMTP_EMAIL or not SMTP_APP_PASSWORD:
        raise ValueError("SMTP credentials are not configured.")

    message = EmailMessage()

    message["Subject"] = f"Libri Order #{order_id} - Payment Confirmation"
    message["From"] = SMTP_EMAIL
    message["To"] = recipient_email

    message.set_content(
        f"""
Hello,

Thank you for shopping with Libri!

Your payment has been successfully verified.

Order ID: #{order_id}
Total Amount: Rs. {total_amount}

Your invoice is attached to this email.

Thank you for choosing Libri!

Regards,
Libri Team
"""
    )

    pdf_buffer.seek(0)

    message.add_attachment(
        pdf_buffer.read(),
        maintype="application",
        subtype="pdf",
        filename=f"Libri_Invoice_{order_id}.pdf"
    )

    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(SMTP_EMAIL, SMTP_APP_PASSWORD)
        server.send_message(message)
