import { useEffect, useId, useRef, useState } from 'react';
import type { LocationKind } from '../../types/bookingWizard';
import { suggestPlaces, type PlaceSuggestion } from '../../services/mapboxGeocode';
import { isMapboxConfigured } from '../../utils/mapbox';

const DEBOUNCE_MS = 280;

interface LocationAutocompleteProps {
  id: string;
  value: string;
  placeholder: string;
  kind: LocationKind;
  proximity?: { longitude: number; latitude: number };
  onValueChange: (value: string) => void;
  inputClassName?: string;
  onDropdownOpenChange?: (open: boolean) => void;
}

const LocationAutocomplete = ({
  id,
  value,
  placeholder,
  kind,
  proximity,
  onValueChange,
  inputClassName = '',
  onDropdownOpenChange,
}: LocationAutocompleteProps) => {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const searchSessionRef = useRef(crypto.randomUUID());
  const committedValueRef = useRef<string | null>(null);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const mapboxOn = isMapboxConfigured();

  useEffect(() => {
    onDropdownOpenChange?.(open);
  }, [open, onDropdownOpenChange]);

  useEffect(() => {
    return () => onDropdownOpenChange?.(false);
  }, [onDropdownOpenChange]);

  useEffect(() => {
    if (!mapboxOn) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    if (committedValueRef.current === trimmed) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    const handle = window.setTimeout(() => {
      void (async () => {
        setLoading(true);
        try {
          const next = await suggestPlaces(trimmed, {
            kind,
            proximity,
            limit: 6,
            searchSessionToken: searchSessionRef.current,
          });
          setSuggestions(next);
          const stillCommitted = committedValueRef.current === value.trim();
          if (!stillCommitted) {
            setOpen(next.length > 0);
          }
          setActiveIndex(-1);
        } catch {
          setSuggestions([]);
          setOpen(false);
        } finally {
          setLoading(false);
        }
      })();
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(handle);
  }, [value, kind, proximity, mapboxOn]);

  const selectSuggestion = (item: PlaceSuggestion) => {
    committedValueRef.current = item.placeName;
    onValueChange(item.placeName);
    searchSessionRef.current = crypto.randomUUID();
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
    setLoading(false);
  };

  const handleInputChange = (next: string) => {
    if (committedValueRef.current !== null && next.trim() !== committedValueRef.current) {
      committedValueRef.current = null;
    }
    onValueChange(next);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && suggestions.length > 0) {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (i + 1) % suggestions.length);
      return;
    }
    if (e.key === 'ArrowUp' && suggestions.length > 0) {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
      return;
    }
    if (e.key === 'Enter' && open && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      selectSuggestion(suggestions[activeIndex]);
      return;
    }
    if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative z-30 min-w-0 flex-1">
      <input
        id={id}
        type="text"
        value={value}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        name={`location-${id}`}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={() => {
          if (committedValueRef.current === value.trim()) return;
          if (suggestions.length > 0) setOpen(true);
        }}
        onBlur={(e) => {
          const related = e.relatedTarget as Node | null;
          if (related && rootRef.current?.contains(related)) return;
          window.setTimeout(() => setOpen(false), 120);
        }}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={inputClassName}
      />
      {mapboxOn && open && suggestions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-0.5 max-h-44 overflow-auto rounded-sm border border-neutral-300 bg-white py-0.5 shadow-lg"
        >
          {suggestions.map((item, index) => (
            <li key={`${item.id}-${index}`} role="option" aria-selected={index === activeIndex}>
              <button
                type="button"
                tabIndex={-1}
                className={`block w-full px-2 py-1.5 text-left text-[11px] leading-snug text-neutral-800 hover:bg-neutral-100 ${
                  index === activeIndex ? 'bg-sky-50' : ''
                }`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectSuggestion(item);
                }}
              >
                {item.label ?? item.placeName}
              </button>
            </li>
          ))}
        </ul>
      )}
      {mapboxOn && loading && !open && (
        <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[9px] text-neutral-400">
          …
        </span>
      )}
    </div>
  );
};

export default LocationAutocomplete;