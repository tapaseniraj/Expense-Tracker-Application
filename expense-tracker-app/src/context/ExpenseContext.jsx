import { createContext, useCallback, useContext, useEffect, useReducer } from "react";

const ExpenseContext = createContext();

const initialState = {
  expenses: [],
  loading: false,
  error: null,
};

const expenseReducer = (state, action) => {
  switch (action.type) {
    case "ADD_EXPENSE":
      return { ...state, expenses: [...state.expenses, action.payload] };
    case "DELETE_EXPENSE":
      return {
        ...state,
        expenses: state.expenses.filter(
          (expense) => expense.id !== action.payload.id
        ),
      };
    case "UPDATE_EXPENSE":
      return {
        ...state,
        expenses: state.expenses.map((expense) =>
          expense.id === action.payload.id ? action.payload : expense
        ),
      };
    case "SET_EXPENSES":
      return { ...state, expenses: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

export const ExpenseProvider = ({ children }) => {
  const [state, dispatch] = useReducer(expenseReducer, initialState);

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api").replace(
      /\/$/,
      ""
    );

  const normalizeExpense = (expense) => ({
    ...expense,
    category: expense.category?.toLowerCase() || "other",
  });

  const sendRequest = useCallback(
    async (path, options = {}) => {
      const response = await fetch(`${apiBaseUrl}${path}`, {
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        ...options,
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Something went wrong");
      }

      if (response.status === 204) {
        return null;
      }

      return response.json();
    },
    [apiBaseUrl]
  );

  const loadExpenses = useCallback(async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const data = await sendRequest("/expenses");
      dispatch({
        type: "SET_EXPENSES",
        payload: data.map((expense) => normalizeExpense(expense)),
      });
      dispatch({ type: "SET_ERROR", payload: null });
    } catch (error) {
      console.error("Failed to fetch expenses: ", error);
      dispatch({ type: "SET_ERROR", payload: error.message });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, [sendRequest]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const value = {
    ...state,
    refreshExpenses: loadExpenses,
    addExpense: async (expense) => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        const payload = {
          ...expense,
          category: expense.category?.toUpperCase(),
        };
        const created = await sendRequest("/expenses", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        dispatch({
          type: "ADD_EXPENSE",
          payload: normalizeExpense(created),
        });
        dispatch({ type: "SET_ERROR", payload: null });
      } catch (error) {
        console.error("Failed to add expense: ", error);
        dispatch({ type: "SET_ERROR", payload: error.message });
        throw error;
      } finally {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    },
    deleteExpense: async (id) => {
      try {
        await sendRequest(`/expenses/${id}`, { method: "DELETE" });
        dispatch({ type: "DELETE_EXPENSE", payload: { id } });
      } catch (error) {
        console.error("Failed to delete expense: ", error);
        dispatch({ type: "SET_ERROR", payload: error.message });
        throw error;
      }
    },
    updateExpense: async (expense) => {
      try {
        const payload = {
          ...expense,
          category: expense.category?.toUpperCase(),
        };
        const updated = await sendRequest(`/expenses/${expense.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        dispatch({
          type: "UPDATE_EXPENSE",
          payload: normalizeExpense(updated),
        });
      } catch (error) {
        console.error("Failed to update expense: ", error);
        dispatch({ type: "SET_ERROR", payload: error.message });
        throw error;
      }
    },
  };

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
};

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error("useExpenses must be used within an ExpenseProvider");
  }
  return context;
};
