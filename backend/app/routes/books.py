
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.book import Book
from app.schemas.book import BookCreate, BookUpdate, BookResponse

router = APIRouter(
    prefix="/api/books",
    tags=["Books"]
)


# Add a new book
@router.post(
    "/",
    response_model=BookResponse,
    status_code=status.HTTP_201_CREATED
)
def add_book(book_data: BookCreate, db: Session = Depends(get_db)):

    new_book = Book(**book_data.model_dump())

    db.add(new_book)

    try:
        db.commit()
        db.refresh(new_book)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A book with this ISBN already exists."
        )

    return new_book


# Get all books
@router.get(
    "/",
    response_model=list[BookResponse]
)
def get_books(db: Session = Depends(get_db)):

    books = db.query(Book).filter(
        Book.is_active == True
    ).order_by(Book.book_id.desc()).all()

    return books


from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.book import Book
from app.schemas.book import BookCreate, BookUpdate, BookResponse

router = APIRouter(
    prefix="/api/books",
    tags=["Books"]
)

# Add a new book
@router.post(
    "/",
    response_model=BookResponse,
    status_code=status.HTTP_201_CREATED
)
def add_book(book_data: BookCreate, db: Session = Depends(get_db)):

    new_book = Book(**book_data.model_dump())

    db.add(new_book)

    try:
        db.commit()
        db.refresh(new_book)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A book with this ISBN already exists."
        )

    return new_book


# Get all books
@router.get(
    "/",
    response_model=list[BookResponse]
)
def get_books(db: Session = Depends(get_db)):

    books = db.query(Book).filter(
        Book.is_active == True
    ).order_by(Book.book_id.desc()).all()

    return books

@router.delete("/{book_id}")
def delete_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(
        Book.book_id == book_id,
        Book.is_active == True
    ).first()

    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found."
        )

    book.is_active = False

    db.commit()

    return {
        "message": "Book deleted successfully."
    }


@router.put("/{book_id}", response_model=BookResponse)
def update_book(
    book_id: int,
    book_data: BookUpdate,
    db: Session = Depends(get_db)
):
    book = db.query(Book).filter(
        Book.book_id == book_id,
        Book.is_active == True
    ).first()

    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found."
        )

    update_data = book_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(book, field, value)

    try:
        db.commit()
        db.refresh(book)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A book with this ISBN already exists."
        )

    return book