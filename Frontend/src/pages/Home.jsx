import React, { useContext, useEffect } from 'react'
import './home.css'
import NormalHome from '../Components/NormalHome';
import SearchedItems from '../Components/SearchedItems';
import { SearchContextCreate } from '../SearchContext';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api';

const Home = () => {
    
    const {
        setSearchItems,
        setSearchItem,
        setSearchLoading,
        setSearchError,
        setSearchPageInfo,
    } = useContext(SearchContextCreate);
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q')?.trim() || '';
    const category = searchParams.get('category')?.trim() || '';
    const page = Math.max(Number(searchParams.get('page') || 0), 0);

    useEffect(() => {
        let cancelled = false;

        if (!query && !category) {
            setSearchItems(null);
            setSearchItem('');
            setSearchLoading(false);
            setSearchError('');
            setSearchPageInfo({ page: 0, size: 12, totalElements: 0, totalPages: 0 });
            return () => {
                cancelled = true;
            };
        }

        const loadSearchResults = async () => {
            setSearchItem(query);
            setSearchLoading(true);
            setSearchError('');

            try {
                const products = category
                    ? await apiFetch(`/products?category=${encodeURIComponent(category)}&page=${page}&size=12`)
                    : await apiFetch(`/products/search?q=${encodeURIComponent(query)}&page=${page}&size=12`);
                if (!cancelled) {
                    setSearchItems(products?.content || []);
                    setSearchPageInfo({
                        page: products?.page || 0,
                        size: products?.size || 12,
                        totalElements: products?.totalElements || 0,
                        totalPages: products?.totalPages || 0,
                    });
                }
            } catch (err) {
                if (!cancelled) {
                    setSearchItems([]);
                    setSearchPageInfo({ page: 0, size: 12, totalElements: 0, totalPages: 0 });
                    setSearchError(err.message || 'Unable to search products');
                }
            } finally {
                if (!cancelled) {
                    setSearchLoading(false);
                }
            }
        };

        loadSearchResults();

        return () => {
            cancelled = true;
        };
    }, [query, category, page, setSearchError, setSearchItem, setSearchItems, setSearchLoading, setSearchPageInfo])

    
  return (
    <>


        

        { !query && !category && <NormalHome />}
        {(query || category) && <SearchedItems />}
    </>
  )
}

export default Home
