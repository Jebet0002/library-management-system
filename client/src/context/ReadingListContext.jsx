import { createContext, useContext, useEffect, useReducer } from "react";

const STORAGE_KEY = "lms_reading_list";
const ReadingListContext = createContext(null);

function loadInitialList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK": {
      if (!action.payload || state.some((item) => item.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];
    }
    case "REMOVE_BOOK":
      return state.filter((item) => item.id !== action.payload);
    case "CLEAR_LIST":
      return [];
    case "MERGE_LIST": {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const existingIds = new Set(state.map((item) => item.id));
      const uniqueNew = incoming.filter((item) => item && !existingIds.has(item.id));
      return [...state, ...uniqueNew];
    }
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, [], loadInitialList);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }, [readingList]);

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error("useReadingList must be used inside ReadingListProvider");
  }
  return ctx;
}