
function BookCover({ book, large = false }) {
  return (
    <div
      className={`overflow-hidden rounded-lg bg-slate-100 shadow-md ${
        large ? "h-52 w-36" : "h-36 w-24"
      }`}
    >
      {book.cover ? (
        <img
          src={book.cover}
          alt={`${book.title} book cover`}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-3 text-center text-xs text-slate-400">
          Cover unavailable
        </div>
      )}
    </div>
  );
}

export default BookCover;
