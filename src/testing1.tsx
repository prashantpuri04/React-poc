import React from "react";
import { useState,useEffect } from "react";
const FRUITS = [
  'Apple', 'Apricot', 'Avocado', 'Banana', 'Blackberry', 'Blueberry',
  'Cherry', 'Coconut', 'Cranberry', 'Date', 'Dragonfruit', 'Fig',
  'Grape', 'Grapefruit', 'Guava', 'Kiwi', 'Lemon', 'Lime', 'Lychee',
  'Mango', 'Melon', 'Orange', 'Papaya', 'Peach', 'Pear', 'Pineapple',
  'Plum', 'Pomegranate', 'Raspberry', 'Strawberry', 'Watermelon',
];

function searchFruits(query: string): Promise<string[]> {
  console.log('API called with:', query);
  const delay = 300 + Math.random() * 700; // 300–1000ms, random on purpose
  return new Promise((resolve) => {
    setTimeout(() => {
      const q = query.toLowerCase();
      resolve(FRUITS.filter((f) => f.toLowerCase().includes(q)));
    }, delay);
  });
}

// Wraps the part of `text` that matches `query` in <strong>, e.g. "Gr<strong>ap</strong>e"
function highlightMatch(text: string, query: string) {
  const start = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (start === -1) return text;
  const end = start + query.trim().length;
  return (
    <>
      {text.slice(0, start)}
      <strong>{text.slice(start, end)}</strong>
      {text.slice(end)}
    </>
  );
}


const AutoComplete = () => {

    const [query, setQuery] = useState('');
    const [results, setResults] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    // Which item is highlighted; -1 = nothing
    const [activeIndex, setActiveIndex] = useState(-1);
    // Is the dropdown open? Closed after picking an item or pressing Esc
    const [open, setOpen] = useState(false);

    useEffect(() => {
        // Empty box or closed list: don't call the API
        if (query.trim() === '' || !open) return;
        let ignore = false;
        const timer = setTimeout(() => {
           
            searchFruits(query).then((res) => {
                if (ignore) return; // ignore results if query changed
            setResults(res);
            setLoading(false); // results arrived → loading off
        });
        },300);
        return () => {
            clearTimeout(timer);
            ignore = true;
        }; // cleanup function to clear the timer if the component unmounts or query changes
        
    }, [query, open]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQuery(value);
        // User typed → loading on, but only if there's something to search
        setLoading(value.trim() !== '');
        setActiveIndex(-1); // new search → old highlight no longer makes sense
        setOpen(true);      // typing reopens the list
    }

    const selectItem = (fruit: string) => {
        setQuery(fruit);
        setOpen(false); // close the list, so picking doesn't trigger a new search
        setActiveIndex(-1);
    }

    // Used by Esc and by clicking outside
    const closeList = () => {
        setOpen(false);
        setLoading(false);
        setActiveIndex(-1);
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        // Esc should work even while loading, so check it before the guard below
        if (e.key === 'Escape') {
            closeList();
            return;
        }
        if (!open || results.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault(); // stop the text cursor from moving
            setActiveIndex((i) => Math.min(i + 1, results.length - 1)); // stop at last item
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, 0)); // stop at first item
        } else if (e.key === 'Enter') {
            if (activeIndex >= 0) selectItem(results[activeIndex]); // nothing highlighted → do nothing
        }
    }

    const hasQuery = query.trim() !== '';
    const showList = hasQuery && open;


    return(
        <>
        <h1> Autocomplete </h1>
        <input
            type="text"
            value={query}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={closeList} // focus left the input (clicked outside, Tab) → close
            placeholder="Search fruits..."
            // Screen-reader support: tells assistive tech this is an autocomplete
            role="combobox"
            aria-expanded={showList}
            aria-controls="fruit-list"
            aria-autocomplete="list"
            aria-activedescendant={activeIndex >= 0 ? `fruit-${activeIndex}` : undefined}
        />
        {showList && loading && <p>Loading...</p>}
        {showList && !loading && results.length === 0 && <p>No results</p>}
        {showList && (
            <ul id="fruit-list" role="listbox">
                {results.map((fruit, i) => (
                    <li
                        key={fruit}
                        id={`fruit-${i}`}
                        role="option"
                        aria-selected={i === activeIndex}
                        // mousedown fires before the input's blur; preventDefault keeps focus
                        // in the input, so the list doesn't close before the click lands
                        onMouseDown={(e) => {
                            e.preventDefault();
                            selectItem(fruit);
                        }}
                        onMouseEnter={() => setActiveIndex(i)} // mouse and keyboard share one highlight
                        style={{
                            background: i === activeIndex ? '#cce4ff' : 'transparent',
                            cursor: 'pointer',
                        }}
                    >
                        {highlightMatch(fruit, query)}
                    </li>
                ))}
            </ul>
        )}
        </>
    )
}


export default AutoComplete;