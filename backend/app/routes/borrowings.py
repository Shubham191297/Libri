from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.book import Book
from app.models.borrowing import Borrowing
from app.models.user import User
from app.schemas.borrowing import BorrowingCreate, BorrowingResponse

router = APIRouter(
    prefix="/api/borrowings",
    tags=["Borrowings"]
)


# Borrow a book
@router.post(
    "/",
    response_model=BorrowingResponse,
    status_code=status.HTTP_201_CREATED
)
def borrow_book(
    borrowing_data: BorrowingCreate,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.user_id == borrowing_data.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    book = db.query(Book).filter(
        Book.book_id == borrowing_data.book_id,
        Book.is_active == True
    ).with_for_update().first()

    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found."
        )

    if book.stock <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This book is currently out of stock."
        )

    now = datetime.now()

    borrowing = Borrowing(
        user_id=borrowing_data.user_id,
        book_id=borrowing_data.book_id,
        borrow_date=now,
        due_date=now + timedelta(days=14),
        status="borrowed"
    )

    book.stock -= 1

    db.add(borrowing)
    db.commit()
    db.refresh(borrowing)

    return borrowing


# Get all borrowing records
@router.get(
    "/",
    response_model=list[BorrowingResponse]
)
def get_borrowings(
    db: Session = Depends(get_db)
):
    borrowings = db.query(Borrowing).order_by(
        Borrowing.borrowing_id.desc()
    ).all()

    return borrowings


# Return a borrowed book

# Return a borrowed book
@router.put(
    "/{borrowing_id}/return",
    response_model=BorrowingResponse
)
def return_book(
    borrowing_id: int,
    db: Session = Depends(get_db)
):
    borrowing = db.query(Borrowing).filter(
        Borrowing.borrowing_id == borrowing_id
    ).with_for_update().first()

    if not borrowing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Borrowing record not found."
        )

    if borrowing.status == "returned":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This book has already been returned."
        )

    book = db.query(Book).filter(
        Book.book_id == borrowing.book_id
    ).with_for_update().first()

    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book record not found."
        )

    return_date = datetime.now()

    # Calculate overdue days
    overdue_days = max(
        0,
        (return_date.date() - borrowing.due_date.date()).days
    )

    # Fine: Rs. 10 per overdue day
    fine_per_day = Decimal("10.00")
    borrowing.fine_amount = Decimal(overdue_days) * fine_per_day

    borrowing.status = "returned"
    borrowing.return_date = return_date

    # Restore book stock
    book.stock += 1

    db.commit()
    db.refresh(borrowing)

    return borrowing