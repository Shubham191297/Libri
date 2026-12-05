
from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


def generate_invoice_pdf(order, user, items):
    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
    )

    styles = getSampleStyleSheet()

    styles.add(
        ParagraphStyle(
            name="InvoiceTitle",
            parent=styles["Title"],
            fontSize=25,
            textColor=colors.HexColor("#3730A3"),
            alignment=TA_CENTER,
            spaceAfter=15,
        )
    )

    styles.add(
        ParagraphStyle(
            name="RightAlign",
            parent=styles["Normal"],
            alignment=TA_RIGHT,
        )
    )

    elements = []

    # Invoice heading
    elements.append(Paragraph("LIBRI", styles["InvoiceTitle"]))
    elements.append(
        Paragraph("BOOKSTORE INVOICE", styles["Heading2"])
    )
    elements.append(Spacer(1, 10))

    # Invoice information
    invoice_number = f"INV-{order.order_id:06d}"

    order_date = (
        order.order_date.strftime("%d-%m-%Y")
        if order.order_date
        else "N/A"
    )

    invoice_info = [
        [
            Paragraph(
                f"<b>Invoice Number:</b> {invoice_number}",
                styles["Normal"],
            ),
            Paragraph(
                f"<b>Order ID:</b> #{order.order_id}",
                styles["RightAlign"],
            ),
        ],
        [
            Paragraph(
                f"<b>Invoice Date:</b> {order_date}",
                styles["Normal"],
            ),
            Paragraph(
                f"<b>Payment:</b> {escape(order.payment_status.title())}",
                styles["RightAlign"],
            ),
        ],
    ]

    info_table = Table(invoice_info, colWidths=[85 * mm, 85 * mm])
    info_table.setStyle(
        TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ])
    )

    elements.append(info_table)
    elements.append(Spacer(1, 20))

    # Customer information
    elements.append(
        Paragraph("Bill To", styles["Heading2"])
    )

    customer_details = [
        f"<b>Name:</b> {escape(user.name)}",
        f"<b>Email:</b> {escape(user.email)}",
    ]

    if user.phone:
        customer_details.append(
            f"<b>Phone:</b> {escape(user.phone)}"
        )

    if user.address:
        customer_details.append(
            f"<b>Address:</b> {escape(user.address)}"
        )

    for detail in customer_details:
        elements.append(
            Paragraph(detail, styles["Normal"])
        )

    elements.append(Spacer(1, 20))

    # Order items
    table_data = [
        ["Book", "Quantity", "Unit Price", "Subtotal"]
    ]

    for item in items:
        table_data.append([
            Paragraph(escape(item["title"]), styles["Normal"]),
            str(item["quantity"]),
            f"Rs. {item['unit_price']:,.2f}",
            f"Rs. {item['subtotal']:,.2f}",
        ])

    items_table = Table(
        table_data,
        colWidths=[85 * mm, 20 * mm, 30 * mm, 35 * mm],
        repeatRows=1,
    )

    items_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#3730A3")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ("ALIGN", (1, 1), (-1, -1), "RIGHT"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("PADDING", (0, 0), (-1, -1), 8),
        ])
    )

    elements.append(items_table)
    elements.append(Spacer(1, 20))

    # Total
    total_table = Table(
        [[
            "Total Amount",
            f"Rs. {order.total_amount:,.2f}",
        ]],
        colWidths=[120 * mm, 50 * mm],
    )

    total_table.setStyle(
        TableStyle([
            ("FONTNAME", (0, 0), (-1, -1), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 13),
            ("ALIGN", (1, 0), (1, 0), "RIGHT"),
            ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#3730A3")),
            ("TOPPADDING", (0, 0), (-1, -1), 10),
        ])
    )

    elements.append(total_table)
    elements.append(Spacer(1, 20))

    # Payment reference
    if order.razorpay_payment_id:
        elements.append(
            Paragraph(
                f"<b>Razorpay Payment ID:</b> "
                f"{escape(order.razorpay_payment_id)}",
                styles["Normal"],
            )
        )

    elements.append(Spacer(1, 30))
    elements.append(
        Paragraph(
            "Thank you for shopping with Libri!",
            styles["Normal"],
        )
    )

    document.build(elements)

    buffer.seek(0)
    return buffer
