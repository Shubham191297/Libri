from datetime import date
from pydantic import BaseModel, ConfigDict


class BorrowingCreate(BaseModel):
    user_id: int
    book_id: int


class BorrowingResponse(BaseModel):
    borrowing_id: int
    user_id: int
    book_id: int
    borrow_date: date
    due_date: date
    return_date: date | None
    status: str

    model_config = ConfigDict(from_attributes=True)