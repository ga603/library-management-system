import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const genres = ['Fiction', 'Science Fiction', 'Fantasy', 'Mystery'];

// The isbn values are sample catalog identifiers, not the real ISBNs.
const books = [
  { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: 'SAMPLE-0001', publishedYear: 1958, genre: 'Fiction' },
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: 'SAMPLE-0002', publishedYear: 1813, genre: 'Fiction' },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: 'SAMPLE-0003', publishedYear: 1960, genre: 'Fiction' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: 'SAMPLE-0004', publishedYear: 1925, genre: 'Fiction' },

  { title: 'Dune', author: 'Frank Herbert', isbn: 'SAMPLE-0005', publishedYear: 1965, genre: 'Science Fiction' },
  { title: 'Foundation', author: 'Isaac Asimov', isbn: 'SAMPLE-0006', publishedYear: 1951, genre: 'Science Fiction' },
  { title: 'Neuromancer', author: 'William Gibson', isbn: 'SAMPLE-0007', publishedYear: 1984, genre: 'Science Fiction' },
  { title: 'Kindred', author: 'Octavia E. Butler', isbn: 'SAMPLE-0008', publishedYear: 1979, genre: 'Science Fiction' },

  { title: 'The Hobbit', author: 'J. R. R. Tolkien', isbn: 'SAMPLE-0009', publishedYear: 1937, genre: 'Fantasy' },
  { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', isbn: 'SAMPLE-0010', publishedYear: 1968, genre: 'Fantasy' },
  { title: 'A Game of Thrones', author: 'George R. R. Martin', isbn: 'SAMPLE-0011', publishedYear: 1996, genre: 'Fantasy' },
  { title: 'The Name of the Wind', author: 'Patrick Rothfuss', isbn: 'SAMPLE-0012', publishedYear: 2007, genre: 'Fantasy' },

  { title: 'Murder on the Orient Express', author: 'Agatha Christie', isbn: 'SAMPLE-0013', publishedYear: 1934, genre: 'Mystery' },
  { title: 'The Hound of the Baskervilles', author: 'Arthur Conan Doyle', isbn: 'SAMPLE-0014', publishedYear: 1902, genre: 'Mystery' },
  { title: 'The Big Sleep', author: 'Raymond Chandler', isbn: 'SAMPLE-0015', publishedYear: 1939, genre: 'Mystery' },
  { title: 'Gone Girl', author: 'Gillian Flynn', isbn: 'SAMPLE-0016', publishedYear: 2012, genre: 'Mystery' },
];

async function main(): Promise<void> {
  // Upserts make the script safe to run more than once.
  for (const name of genres) {
    await prisma.genre.upsert({ where: { name }, update: {}, create: { name } });
  }

  for (const { genre, ...book } of books) {
    const data = { ...book, genre: { connect: { name: genre } } };
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: data,
      create: data,
    });
  }

  console.log(
    `Seed complete: ${await prisma.genre.count()} genres, ${await prisma.book.count()} books.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
