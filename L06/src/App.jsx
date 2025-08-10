import React, { useEffect, useReducer, useState } from "react";

// Initial state
const initialState = {
  countries: [],
  search: "",
  page: 1,
  perPage: 10,
  theme: "light",
};

// Reducer
function reducer(state, action) {
  switch (action.type) {
    case "SET_COUNTRIES":
      return { ...state, countries: action.payload };
    case "SET_SEARCH":
      return { ...state, search: action.payload, page: 1 };
    case "NEXT_PAGE":
      return { ...state, page: state.page + 1 };
    case "PREV_PAGE":
      return { ...state, page: Math.max(1, state.page - 1) };
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "light" ? "dark" : "light" };
    default:
      throw new Error("Invalid action type");
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [loading, setLoading] = useState(true);

  // Fetch countries from API
  useEffect(() => {
    fetch("https://api.first.org/data/v1/countries")
      .then((res) => res.json())
      .then((data) => {
        const countriesArray = Object.values(data.data);
        dispatch({ type: "SET_COUNTRIES", payload: countriesArray });
        setLoading(false);
      });
  }, []);

  // Filter countries based on search
  const filteredCountries = state.countries.filter((c) =>
    c.country.toLowerCase().includes(state.search.toLowerCase())
  );

  // Pagination
  const startIndex = (state.page - 1) * state.perPage;
  const paginatedCountries = filteredCountries.slice(
    startIndex,
    startIndex + state.perPage
  );

  return (
    <div
      style={{
        backgroundColor: state.theme === "light" ? "#fff" : "#333",
        color: state.theme === "light" ? "#000" : "#fff",
        minHeight: "100vh",
        padding: "20px",
      }}
    >
      <h1>Country List</h1>
      <button onClick={() => dispatch({ type: "TOGGLE_THEME" })}>
        Toggle {state.theme === "light" ? "Dark" : "Light"} Mode
      </button>

      <input
        type="text"
        placeholder="Search country..."
        value={state.search}
        onChange={(e) =>
          dispatch({ type: "SET_SEARCH", payload: e.target.value })
        }
        style={{ marginLeft: "10px", padding: "5px" }}
      />

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <ul>
            {paginatedCountries.map((c, i) => (
              <li key={i}>
                <strong>{c.country}</strong> - {c.region}
              </li>
            ))}
          </ul>

          <div style={{ marginTop: "10px" }}>
            <button onClick={() => dispatch({ type: "PREV_PAGE" })}>
              Prev
            </button>
            <span style={{ margin: "0 10px" }}>Page {state.page}</span>
            <button onClick={() => dispatch({ type: "NEXT_PAGE" })}>
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
