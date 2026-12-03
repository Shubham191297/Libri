
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Identity,
    Numeric,
    String,
    text
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Borrowing(Base):
    __tablename__ = "borrowings"

    __table_args__ = (
        CheckConstraint(
            "status IN ('borrowed', 'returned')",
            name="borrowings_status_check"
        ),
        CheckConstraint(
            "due_date > borrow_date",
            name="due_date_after_borrow_date"
        ),
        CheckConstraint(
            "fine_amount >= 0",
            name="nonnegative_fine"
        ),
    )

    borrowing_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=False
    )

    book_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("books.book_id"),
        nullable=False
    )

    borrow_date: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    due_date: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False
    )

    return_date: Mapped[datetime | None] = mapped_column(DateTime)

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'borrowed'")
    )

    fine_amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        server_default=text("0.00")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
