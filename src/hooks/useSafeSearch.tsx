import { useState, useEffect } from 'react';
import { createClient } from 'some-database-client'; // Replace with actual database client import

const client = createClient(); // Setup database client with configuration

const useSafeSearch = (query) => {
    const [results, setResults] = useState([]);

    useEffect(() => {
        if (query) {
            const fetchResults = async () => {
                try {
                    const sanitizedQuery = client.sql`SELECT * FROM products WHERE name ILIKE ${query} || '%'`; // Safe parameterized query
                    const response = await client.query(sanitizedQuery);
                    setResults(response.rows);
                } catch (error) {
                    console.error('Error fetching search results:', error);
                }
            };
            fetchResults();
        }
    }, [query]);

    return results;
};

export default useSafeSearch;