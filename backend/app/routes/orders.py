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
)

router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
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
            book = db.query(Book).filter(
                Book.book_id == item.book_id,
                Book.is_active == True
            ).with_for_update().first()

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

        saved_order = (
            db.query(Order)
            .options(joinedload(Order.items))
            .filter(Order.order_id == order.order_id)
            .first()
        )

        return saved_order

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
    allowed_statuses = ["pending", "completed", "cancelled"]

    if status_data.status not in allowed_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order status."
        )

    order = db.query(Order).filter(
        Order.order_id == order_id
    ).with_for_update().first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found."
        )

    if order.status == "cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cancelled orders cannot be updated."
        )

    if status_data.status == "cancelled":
        items = db.query(OrderItem).filter(
            OrderItem.order_id == order_id
        ).all()

        for item in items:
            book = db.query(Book).filter(
                Book.book_id == item.book_id
            ).with_for_update().first()

            if book:
                book.stock += item.quantity

    order.status = status_data.status

    db.commit()
    db.refresh(order)

    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.order_id == order_id)
        .first()
    )


# Update payment status
@router.put(
    "/{order_id}/payment",
    response_model=OrderResponse
)
def update_payment_status(
    order_id: int,
    payment_data: PaymentStatusUpdate,
    db: Session = Depends(get_db)
):
    allowed_statuses = ["pending", "paid", "failed", "refunded"]

    if payment_data.payment_status not in allowed_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payment status."
        )

    order = db.query(Order).filter(
        Order.order_id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found."
        )

    order.payment_status = payment_data.payment_status

    db.commit()

    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.order_id == order_id)
        .first()
    )


# Cancel an order
@router.delete("/{order_id}")
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(
        Order.order_id == order_id
    ).with_for_update().first()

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

    items = db.query(OrderItem).filter(
        OrderItem.order_id == order_id
    ).all()

    for item in items:
        book = db.query(Book).filter(
            Book.book_id == item.book_id
        ).with_for_update().first()

        if book:
            book.stock += item.quantity

    order.status = "cancelled"

    db.commit()

    return {
        "message": "Order cancelled successfully."
    }
