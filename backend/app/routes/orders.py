
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.book import Book
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.user import User
from app.schemas.order import (
    OrderCreate,
    OrderResponse,
    OrderStatusUpdate,
    PaymentStatusUpdate,
    RazorpayPaymentVerification,
)

from app.razorpay_client import razorpay_client, RAZORPAY_KEY_ID

from fastapi.responses import StreamingResponse
from app.utils.invoice import generate_invoice_pdf
from app.utils.email import send_email_with_invoice

router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
)


# Create Razorpay payment order
@router.post("/{order_id}/payment/create")
def create_razorpay_order(
    order_id: int,
    db: Session = Depends(get_db)
):
    try:
        order = (
            db.query(Order)
            .filter(Order.order_id == order_id)
            .with_for_update()
            .first()
        )

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found."
            )

        if order.status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only pending orders can be paid."
            )

        if order.payment_status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This order is not awaiting payment."
            )

        # Reuse an existing Razorpay order if one was already created
        if order.razorpay_order_id:
            return {
                "key_id": RAZORPAY_KEY_ID,
                "razorpay_order_id": order.razorpay_order_id,
                "amount": int(order.total_amount * 100),
                "currency": "INR",
                "libri_order_id": order.order_id
            }

        amount_in_paise = int(order.total_amount * 100)

        if amount_in_paise <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Order amount must be greater than zero."
            )

        razorpay_order = razorpay_client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "receipt": f"libri_order_{order.order_id}"
        })

        order.razorpay_order_id = razorpay_order["id"]

        db.commit()

        return {
            "key_id": RAZORPAY_KEY_ID,
            "razorpay_order_id": razorpay_order["id"],
            "amount": amount_in_paise,
            "currency": "INR",
            "libri_order_id": order.order_id
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to create Razorpay payment order."
        )
        
        

# Verify Razorpay payment
@router.post("/{order_id}/payment/verify")
def verify_razorpay_payment(
    order_id: int,
    payment_data: RazorpayPaymentVerification,
    db: Session = Depends(get_db)
):
    try:
        order = (
            db.query(Order)
            .filter(Order.order_id == order_id)
            .with_for_update()
            .first()
        )

        if not order:
            raise HTTPException(
                status_code=404,
                detail="Order not found."
            )

        if not order.razorpay_order_id:
            raise HTTPException(
                status_code=400,
                detail="Razorpay order has not been created."
            )

        if payment_data.razorpay_order_id != order.razorpay_order_id:
            raise HTTPException(
                status_code=400,
                detail="Razorpay order ID mismatch."
            )

        if order.status != "pending":
            raise HTTPException(
                status_code=400,
                detail="This order cannot be paid."
            )

        if order.payment_status == "paid":
            raise HTTPException(
                status_code=400,
                detail="This order is already paid."
            )

        # Verify Razorpay signature
        razorpay_client.utility.verify_payment_signature({
            "razorpay_order_id": payment_data.razorpay_order_id,
            "razorpay_payment_id": payment_data.razorpay_payment_id,
            "razorpay_signature": payment_data.razorpay_signature
        })

        # Fetch actual payment details from Razorpay
        payment = razorpay_client.payment.fetch(
            payment_data.razorpay_payment_id
        )

        expected_amount = int(order.total_amount * 100)

        if payment["order_id"] != order.razorpay_order_id:
            raise HTTPException(
                status_code=400,
                detail="Payment does not belong to this order."
            )

        if payment["amount"] != expected_amount:
            raise HTTPException(
                status_code=400,
                detail="Payment amount mismatch."
            )

        if payment["currency"] != "INR":
            raise HTTPException(
                status_code=400,
                detail="Invalid payment currency."
            )

        if payment["status"] != "captured":
            raise HTTPException(
                status_code=400,
                detail="Payment has not been captured yet."
            )
        

        order.payment_status = "paid"
        order.razorpay_payment_id = payment_data.razorpay_payment_id

        db.commit()

        return {
            "message": "Payment verified successfully.",
            "order_id": order.order_id,
            "payment_status": order.payment_status,
            "razorpay_payment_id": order.razorpay_payment_id
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Payment verification failed."
        )

# Place a new order
@router.post(
    "/",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED
)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db)
):
    try:
        user = db.query(User).filter(
            User.user_id == order_data.user_id,
            User.is_active == True
        ).first()

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found."
            )

        order = Order(
            user_id=order_data.user_id,
            total_amount=Decimal("0.00"),
            status="pending",
            payment_status="pending"
        )

        db.add(order)
        db.flush()

        total_amount = Decimal("0.00")

        for item in order_data.items:
            book = (
                db.query(Book)
                .filter(
                    Book.book_id == item.book_id,
                    Book.is_active == True
                )
                .with_for_update()
                .first()
            )

            if not book:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Book {item.book_id} not found."
                )

            if book.stock < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for '{book.title}'."
                )

            unit_price = Decimal(str(book.price))
            subtotal = unit_price * item.quantity

            order_item = OrderItem(
                order_id=order.order_id,
                book_id=book.book_id,
                quantity=item.quantity,
                unit_price=unit_price,
                subtotal=subtotal
            )

            db.add(order_item)

            book.stock -= item.quantity
            total_amount += subtotal

        order.total_amount = total_amount

        db.commit()

        return (
            db.query(Order)
            .options(joinedload(Order.items))
            .filter(Order.order_id == order.order_id)
            .first()
        )

    except Exception:
        db.rollback()
        raise


# Get all orders
@router.get(
    "/",
    response_model=list[OrderResponse]
)
def get_orders(db: Session = Depends(get_db)):
    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .order_by(Order.order_id.desc())
        .all()
    )


# Get one order
@router.get(
    "/{order_id}",
    response_model=OrderResponse
)
def get_order(
    order_id: int,
    db: Session = Depends(get_db)
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.order_id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found."
        )

    return order


# Update order status

@router.put(
    "/{order_id}/status",
    response_model=OrderResponse
)
def update_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db)
):
    if status_data.status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Only the completed status can be set here."
        )

    try:
        order = (
            db.query(Order)
            .filter(Order.order_id == order_id)
            .with_for_update()
            .first()
        )

        if not order:
            raise HTTPException(
                status_code=404,
                detail="Order not found."
            )

        if order.status == "cancelled":
            raise HTTPException(
                status_code=400,
                detail="Cancelled orders cannot be completed."
            )

        if order.payment_status != "paid":
            raise HTTPException(
                status_code=400,
                detail="Order cannot be completed before payment is confirmed."
            )

        if order.status == "completed":
            raise HTTPException(
                status_code=400,
                detail="Order is already completed."
            )

        order.status = "completed"

        db.commit()

        # Fetch fresh order details after committing
        order = (
            db.query(Order)
            .options(joinedload(Order.items))
            .filter(Order.order_id == order_id)
            .first()
        )

        user = (
            db.query(User)
            .filter(User.user_id == order.user_id)
            .first()
        )

        order_items = (
            db.query(OrderItem, Book)
            .join(Book, OrderItem.book_id == Book.book_id)
            .filter(OrderItem.order_id == order_id)
            .all()
        )

        items = [
            {
                "title": book.title,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "subtotal": item.subtotal,
            }
            for item, book in order_items
        ]

        # Generate and send invoice email
        try:
            pdf_buffer = generate_invoice_pdf(
                order=order,
                user=user,
                items=items
            )

            send_email_with_invoice(
                recipient_email=user.email,
                order_id=order.order_id,
                total_amount=order.total_amount,
                pdf_buffer=pdf_buffer
            )

            print(f"Invoice email sent for order #{order_id}")

        except Exception as email_error:
            print(
                f"Order #{order_id} completed, "
                f"but invoice email failed: {email_error}"
            )

        return order

    except HTTPException:
        db.rollback()
        raise

    except Exception as error:
        db.rollback()
        print("Order completion error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to complete order."
        )


# Cancel an order
@router.delete("/{order_id}")
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db)
):
    try:
        order = (
            db.query(Order)
            .filter(Order.order_id == order_id)
            .with_for_update()
            .first()
        )

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found."
            )

        if order.status == "cancelled":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Order is already cancelled."
            )

        if order.status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only pending orders can be cancelled."
            )

        # Do not allow cancellation of paid orders
        if order.payment_status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Paid orders cannot be cancelled without a refund."
            )

        items = (
            db.query(OrderItem)
            .filter(OrderItem.order_id == order_id)
            .all()
        )

        # Restore the stock of every ordered book
        for item in items:
            book = (
                db.query(Book)
                .filter(Book.book_id == item.book_id)
                .with_for_update()
                .first()
            )

            if not book:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Book {item.book_id} not found."
                )

            book.stock += item.quantity

        order.status = "cancelled"

        db.commit()

        return {
            "message": "Order cancelled successfully.",
            "order_id": order.order_id,
            "status": order.status
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to cancel order."
        )


# Download order invoice

# Download order invoice
@router.get("/{order_id}/invoice")
def download_invoice(
    order_id: int,
    db: Session = Depends(get_db)
):
    try:
        order = (
            db.query(Order)
            .filter(Order.order_id == order_id)
            .first()
        )

        if not order:
            raise HTTPException(
                status_code=404,
                detail="Order not found."
            )

        # Invoice is available only after admin completion and payment
        if order.status != "completed" or order.payment_status != "paid":
            raise HTTPException(
                status_code=400,
                detail="Invoice is available only for completed and paid orders."
            )

        user = (
            db.query(User)
            .filter(User.user_id == order.user_id)
            .first()
        )

        if not user:
            raise HTTPException(
                status_code=404,
                detail="Customer not found."
            )

        order_items = (
            db.query(OrderItem, Book)
            .join(Book, OrderItem.book_id == Book.book_id)
            .filter(OrderItem.order_id == order_id)
            .all()
        )

        items = [
            {
                "title": book.title,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "subtotal": item.subtotal,
            }
            for item, book in order_items
        ]

        pdf_buffer = generate_invoice_pdf(
            order=order,
            user=user,
            items=items
        )

        filename = f"Libri_Invoice_{order.order_id}.pdf"

        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"'
            }
        )

    except HTTPException:
        raise

    except Exception as error:
        print("Invoice generation error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate invoice."
        )
