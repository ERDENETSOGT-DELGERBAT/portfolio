import { useEffect, useState } from 'react';

export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!url) {
      setData(null);
      setLoading(false);
      setError('');
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' }
        });

        if (response.status === 404) {
          throw new Error('GitHub resource not found.');
        }
        if (response.status === 403) {
          throw new Error('GitHub API rate limit reached. Please try again later.');
        }
        if (!response.ok) {
          throw new Error(`Request failed with HTTP ${response.status}.`);
        }

        const result = await response.json();
        if (active) setData(result);
      } catch (err) {
        if (err.name !== 'AbortError' && active) {
          setError(err.message || 'Unable to load data.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [url]);

  return { data, loading, error };
}
