
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class BorrowingCreate(BaseModel):
    user_id: int
    book_id: int


class BorrowingResponse(BaseModel):
    borrowing_id: int
    user_id: int
    book_id: int
    borrow_date: datetime
    due_date: datetime
    return_date: datetime | None = None
    status: str
    fine_amount: Decimal

    model_config = ConfigDict(from_attributes=True)
