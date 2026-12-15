import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode, SubmitEvent } from 'react';

// ---------- Types ----------

type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age: number;
};

// Shape of the whole API response
type UsersResponse = {
  users: User[];
  total: number;
  skip: number;
  limit: number;
};

// ---------- API ----------

const BASE_URL = 'https://dummyjson.com/users';
const PAGE_SIZES = [5, 10, 20];

function buildUrl(page: number, pageSize: number, search: string) {
  const params = new URLSearchParams({
    limit: String(pageSize),
    skip: String((page - 1) * pageSize), // page 1 → skip 0, page 2 → skip pageSize, ...
    select: 'firstName,lastName,email,age',
  });
  if (search) {
    params.set('q', search);
    return `${BASE_URL}/search?${params}`;
  }
  return `${BASE_URL}?${params}`;
}

// ---------- Component ----------

const UsersTable = () => {
  // What to fetch
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');      // search that was submitted
  const [searchInput, setSearchInput] = useState(''); // what's typed in the box
  const [reloadKey, setReloadKey] = useState(0);  // bump to refetch (Retry)

  // What came back
  const [data, setData] = useState<UsersResponse | null>(null);
  const [loading, setLoading] = useState(true); // true: first fetch starts immediately
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Lets us cancel this request if page/search changes before it finishes
    const controller = new AbortController();

    fetch(buildUrl(page, pageSize, search), { signal: controller.signal })
      .then((res) => {
        // fetch only rejects on network failure; 404/500 must be checked by hand
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json() as Promise<UsersResponse>;
      })
      .then((json) => {
        setData(json);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        // We cancelled it ourselves → not an error the user should see
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Something went wrong');
        setLoading(false);
      });

    // Runs when page/pageSize/search/reloadKey changes (or on unmount)
    return () => controller.abort();
  }, [page, pageSize, search, reloadKey]);

  // Every action that triggers a fetch goes through here, so loading turns on
  // in the event handler (not inside the effect)
  const startLoading = () => {
    setLoading(true);
    setError(null);
  };

  const goToPage = (p: number) => {
    startLoading();
    setPage(p);
  };

  const handlePageSizeChange = (size: number) => {
    startLoading();
    setPageSize(size);
    setPage(1); // old page number may not exist with the new size
  };

  const handleSearch = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    startLoading();
    setSearch(searchInput.trim());
    setPage(1);
    setReloadKey((k) => k + 1); // refetch even if the same search is submitted again
  };

  const clearSearch = () => {
    setSearchInput('');
    startLoading();
    setSearch('');
    setPage(1);
    setReloadKey((k) => k + 1);
  };

  const retry = () => {
    startLoading();
    setReloadKey((k) => k + 1);
  };

  // ---------- Derived values ----------
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(page * pageSize, total);

  // ---------- Body: exactly one of these shows ----------
  let body: ReactNode;
  if (error) {
    body = (
      <div role="alert" style={styles.messageBox}>
        <p>⚠️ Couldn't load users: {error}</p>
        <button onClick={retry}>Retry</button>
      </div>
    );
  } else if (!data) {
    // First load, nothing to show yet
    body = <p style={styles.messageBox}>Loading users...</p>;
  } else if (data.users.length === 0) {
    body = (
      <div style={styles.messageBox}>
        <p>{search ? `No users match "${search}".` : 'No users found.'}</p>
        {search && <button onClick={clearSearch}>Clear search</button>}
      </div>
    );
  } else {
    body = (
      // Keep old rows visible (dimmed) while the next page loads, so the table doesn't jump
      <table style={{ ...styles.table, opacity: loading ? 0.5 : 1 }} aria-busy={loading}>
        <thead>
          <tr>
            <th style={styles.cell}>#</th>
            <th style={styles.cell}>Name</th>
            <th style={styles.cell}>Email</th>
            <th style={styles.cell}>Age</th>
          </tr>
        </thead>
        <tbody>
          {data.users.map((user) => (
            <tr key={user.id}>
              <td style={styles.cell}>{user.id}</td>
              <td style={styles.cell}>{user.firstName} {user.lastName}</td>
              <td style={styles.cell}>{user.email}</td>
              <td style={styles.cell}>{user.age}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div style={styles.wrapper}>
      <h1>Users</h1>

      {/* Toolbar: search + page size */}
      <div style={styles.toolbar}>
        <form onSubmit={handleSearch} style={styles.row}>
          <input
            type="search"
            placeholder="Search by name..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <label style={styles.row}>
          Rows per page
          <select value={pageSize} onChange={(e) => handlePageSizeChange(Number(e.target.value))}>
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Small loading hint when we already have rows on screen */}
      <p style={styles.status} aria-live="polite">
        {loading && data ? 'Loading...' : ' '}
      </p>

      {body}

      {/* Pagination: hidden when there's an error or nothing to page through */}
      {!error && total > 0 && (
        <div style={styles.pagination}>
          <span>
            Showing {firstRow}–{lastRow} of {total}
          </span>
          <div style={styles.row}>
            <button onClick={() => goToPage(1)} disabled={page === 1}>« First</button>
            <button onClick={() => goToPage(page - 1)} disabled={page === 1}>‹ Prev</button>
            <span>Page {page} of {totalPages}</span>
            <button onClick={() => goToPage(page + 1)} disabled={page >= totalPages}>Next ›</button>
            <button onClick={() => goToPage(totalPages)} disabled={page >= totalPages}>Last »</button>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- Styles ----------

const styles: Record<string, CSSProperties> = {
  wrapper: { maxWidth: 800, margin: '0 auto', padding: 16, textAlign: 'left' },
  toolbar: { display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 },
  row: { display: 'flex', alignItems: 'center', gap: 8 },
  status: { minHeight: '1.5em', margin: '8px 0', fontSize: 14 },
  table: { width: '100%', borderCollapse: 'collapse', transition: 'opacity 0.2s' },
  cell: { border: '1px solid #ccc', padding: '8px 12px', textAlign: 'left' },
  messageBox: { padding: 24, textAlign: 'center', border: '1px dashed #ccc', borderRadius: 8 },
  pagination: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
};

export default UsersTable;
