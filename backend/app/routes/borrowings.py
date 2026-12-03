from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.book import Book
from app.models.borrowing import Borrowing
from app.schemas.borrowing import BorrowingCreate, BorrowingResponse

router = APIRouter(
    prefix="/api/borrowings",
    tags=["Borrowings"]
)


@router.post(
    "/",
    response_model=BorrowingResponse,
    status_code=status.HTTP_201_CREATED
)
def borrow_book(
    borrowing_data: BorrowingCreate,
    db: Session = Depends(get_db)
):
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

    borrowing = Borrowing(
        user_id=borrowing_data.user_id,
        book_id=borrowing_data.book_id,
        borrow_date=date.today(),
        due_date=date.today() + timedelta(days=14),
        status="borrowed"
    )

    book.stock -= 1

    db.add(borrowing)
    db.commit()
    db.refresh(borrowing)

    return borrowing