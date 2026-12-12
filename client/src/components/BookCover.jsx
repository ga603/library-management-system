const COVER_COLORS = ['#7a2e3a', '#1f4e5f', '#4a3f78', '#2f5d43', '#8a4b1f', '#34456b'];

/** A drawn cover, since the catalog has no images. Each genre has a color. */
export default function BookCover({ book }) {
  return (
    <div
      className="cover"
      style={{ backgroundColor: COVER_COLORS[book.genreId % COVER_COLORS.length] }}
      aria-hidden="true"
    >
      <span className="cover-title">{book.title}</span>
      <span className="cover-author">{book.author}</span>
    </div>
  );
}
