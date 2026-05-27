import React, { createContext, useState } from 'react'


const SearchContextCreate = createContext({})

const SearchContext = ({children}) => {
    const [searchItems, setSearchItems] = useState(null);
    const [searchItem, setSearchItem] = useState('');
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState('');
    const [searchPageInfo, setSearchPageInfo] = useState({
      page: 0,
      size: 12,
      totalElements: 0,
      totalPages: 0,
    });
  return (
    <SearchContextCreate.Provider value={{
      searchItems,
      setSearchItems,
      searchItem,
      setSearchItem,
      searchLoading,
      setSearchLoading,
      searchError,
      setSearchError,
      searchPageInfo,
      setSearchPageInfo,
    }}>
    {children}
    </SearchContextCreate.Provider>
    
  )
}

export default SearchContext
export { SearchContextCreate }
