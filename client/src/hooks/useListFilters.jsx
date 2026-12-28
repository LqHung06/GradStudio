import { createContext, useContext, useState } from 'react';
import { useLocation } from 'react-router-dom';

const Filters = createContext(null);

// Kept in memory for this signed-in session only. Searches can include customer names.
export function ListFiltersProvider({ children }) {
  const state = useState({});
  return <Filters.Provider value={state}>{children}</Filters.Provider>;
}

export function useListFilters() {
  const { pathname } = useLocation();
  const [lists, setLists] = useContext(Filters);
  const { query = '', filter = '' } = lists[pathname] || {};
  function change(patch) {
    setLists((current) => ({ ...current, [pathname]: { ...current[pathname], ...patch } }));
  }
  return {
    query,
    filter,
    setQuery: (value) => change({ query: value }),
    setFilter: (value) => change({ filter: value }),
  };
}
