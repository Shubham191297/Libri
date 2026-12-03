from pydantic import BaseModel, Field


class BookCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    author: str = Field(min_length=1, max_length=255)
    category: str | None = None
    isbn: str = Field(min_length=1, max_length=20)
    description: str | None = None
    cover_url: str | None = None
    publisher: str | None = None
    publication_year: int | None = None
    book_language: str | None = None
    edition: str | None = None
    total_pages: int | None = None
    price: float = Field(ge=0)
    stock: int = Field(ge=0)
    
class BookUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    author: str | None = Field(default=None, min_length=1, max_length=255)
    category: str | None = None
    isbn: str | None = Field(default=None, min_length=1, max_length=20)
    description: str | None = None
    cover_url: str | None = None
    publisher: str | None = None
    publication_year: int | None = None
    book_language: str | None = None
    edition: str | None = None
    total_pages: int | None = None
    price: float | None = Field(default=None, ge=0)
    stock: int | None = Field(default=None, ge=0)
    
class BookResponse(BaseModel):
    book_id: int
    title: str
    author: str
    category: str | None = None
    isbn: str
    description: str | None = None
    cover_url: str | None = None
    publisher: str | None = None
    publication_year: int | None = None
    book_language: str | None = None
    edition: str | None = None
    total_pages: int | None = None
    price: float
    stock: int
    is_active: bool

    model_config = {
        "from_attributes": True
    }