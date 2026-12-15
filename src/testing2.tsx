import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

// ---------- Types ----------

type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  image: string;
};

type UsersResponse = {
  users: User[];
  total: number;
  skip: number;
  limit: number;
};

// ---------- API ----------

const PAGE_SIZE = 20;

function buildUrl(page: number) {
  const params = new URLSearchParams({
    limit: String(PAGE_SIZE),
    skip: String((page - 1) * PAGE_SIZE),
    select: 'firstName,lastName,email,age,image',
  });
  return `https://dummyjson.com/users?${params}`;
}

// ---------- Component ----------

const InfiniteUsers = () => {
  const [users, setUsers] = useState<User[]>([]); // every user loaded so far
  const [page, setPage] = useState(1);            // last page requested
  const [total, setTotal] = useState<number | null>(null); // unknown until first response
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);  // bump to retry the same page

  // The invisible element at the bottom of the list. When it scrolls into view, load more.
  const sentinelRef = useRef<HTMLDivElement>(null);

  const hasMore = total === null || users.length < total;

  // ---------- 1. Fetch a page whenever `page` changes ----------
  useEffect(() => {
    const controller = new AbortController();

    fetch(buildUrl(page), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json() as Promise<UsersResponse>;
      })
      .then((json) => {
        // APPEND to the list instead of replacing it: that's the difference from pagination.
        // Skip any id we already have, just in case a page is ever fetched twice.
        setUsers((prev) => {
          const seen = new Set(prev.map((u) => u.id));
          return [...prev, ...json.users.filter((u) => !seen.has(u.id))];
        });
        setTotal(json.total);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return; // cancelled on purpose, not a real error
        setError(err instanceof Error ? err.message : 'Something went wrong');
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, reloadKey]);

  // ---------- 2. Watch the sentinel ----------
  useEffect(() => {
    const sentinel = sentinelRef.current;
    // Don't watch while a page is loading, after an error, or when everything is loaded.
    // This is what stops one scroll from firing many requests.
    if (!sentinel || loading || error || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setLoading(true);
          setPage((p) => p + 1);
        }
      },
      // Start loading when the sentinel is 300px BELOW the screen edge,
      // so new rows are usually ready before the user reaches the bottom
      { rootMargin: '0px 0px 300px 0px' },
    );

    observer.observe(sentinel);
    // Stop watching when loading/error/hasMore change; a fresh observer is made next run
    return () => observer.disconnect();
  }, [loading, error, hasMore]);

  const retry = () => {
    setError(null);
    setLoading(true);
    setReloadKey((k) => k + 1); // refetch the same page that failed
  };

  return (
    <div style={styles.wrapper}>
      <h1>Users (infinite scroll)</h1>
      {total !== null && (
        <p style={styles.count}>Loaded {users.length} of {total}</p>
      )}

      <ul style={styles.list}>
        {users.map((user) => (
          <li key={user.id} style={styles.card}>
            <img src={user.image} alt="" width={48} height={48} loading="lazy" style={styles.avatar} />
            <div>
              <strong>{user.firstName} {user.lastName}</strong>
              <div style={styles.muted}>{user.email} · {user.age} yrs</div>
            </div>
          </li>
        ))}
      </ul>

      {/* Bottom of the list: exactly one of these shows */}
      <div style={styles.footer} aria-live="polite">
        {loading && <p>Loading more...</p>}

        {error && (
          <div role="alert">
            <p>⚠️ Couldn't load more users: {error}</p>
            <button onClick={retry}>Retry</button>
          </div>
        )}

        {!loading && !error && users.length === 0 && <p>No users found.</p>}

        {!loading && !error && !hasMore && users.length > 0 && (
          <p>🎉 You've reached the end. All {total} users loaded.</p>
        )}
      </div>

      {/* The sentinel: 1px tall and invisible. The observer watches this. */}
      <div ref={sentinelRef} style={{ height: 1 }} />
    </div>
  );
};

// ---------- Styles ----------

const styles: Record<string, CSSProperties> = {
  wrapper: { maxWidth: 600, margin: '0 auto', padding: 16, textAlign: 'left' },
  count: { fontSize: 14, opacity: 0.7 },
  list: { listStyle: 'none', padding: 0, margin: 0 },
  card: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderBottom: '1px solid #ddd',
  },
  avatar: { borderRadius: '50%', background: '#eee', flexShrink: 0 },
  muted: { fontSize: 14, opacity: 0.7 },
  footer: { padding: 24, textAlign: 'center' },
};

export default InfiniteUsers;
