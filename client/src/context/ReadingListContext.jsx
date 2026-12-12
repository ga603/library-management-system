import { createContext, useContext, useEffect, useReducer } from 'react';

const STORAGE_KEY = 'readingList';

const ReadingListContext = createContext(null);

function readingListReducer(books, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      // Adding a book twice has no effect.
      return books.some((book) => book.id === action.book.id)
        ? books
        : [...books, action.book];
    case 'REMOVE_BOOK':
      return books.filter((book) => book.id !== action.id);
    case 'CLEAR_LIST':
      return [];
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

function loadSavedList() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // The saved data is damaged, so start again.
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(readingListReducer, [], loadSavedList);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  const value = {
    books,
    addBook: (book) => dispatch({ type: 'ADD_BOOK', book }),
    removeBook: (id) => dispatch({ type: 'REMOVE_BOOK', id }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
  };

  return <ReadingListContext value={value}>{children}</ReadingListContext>;
}

export function useReadingList() {
  return useContext(ReadingListContext);
}
