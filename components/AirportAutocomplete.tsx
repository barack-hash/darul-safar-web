"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

type AirportOption = {
  code: string;
  name: string;
  country: string;
};

const AIRPORT_OPTIONS: AirportOption[] = [
  { code: 'ADD', name: 'Addis Ababa', country: 'Ethiopia' },
  { code: 'DIR', name: 'Dire Dawa', country: 'Ethiopia' },
  { code: 'IAD', name: 'Washington Dulles', country: 'United States' },
  { code: 'JFK', name: 'New York', country: 'United States' },
  { code: 'LAX', name: 'Los Angeles', country: 'United States' },
  { code: 'ORD', name: 'Chicago', country: 'United States' },
  { code: 'YYZ', name: 'Toronto', country: 'Canada' },
  { code: 'DXB', name: 'Dubai', country: 'United Arab Emirates' },
  { code: 'AUH', name: 'Abu Dhabi', country: 'United Arab Emirates' },
  { code: 'JED', name: 'Jeddah', country: 'Saudi Arabia' },
  { code: 'RUH', name: 'Riyadh', country: 'Saudi Arabia' },
  { code: 'MED', name: 'Medina', country: 'Saudi Arabia' },
  { code: 'MCT', name: 'Muscat', country: 'Oman' },
  { code: 'BAH', name: 'Bahrain', country: 'Bahrain' },
  { code: 'CAI', name: 'Cairo', country: 'Egypt' },
  { code: 'CPT', name: 'Cape Town', country: 'South Africa' },
  { code: 'JNB', name: 'Johannesburg', country: 'South Africa' },
  { code: 'IST', name: 'Istanbul', country: 'Turkey' },
  { code: 'DOH', name: 'Doha', country: 'Qatar' },
  { code: 'BOM', name: 'Mumbai', country: 'India' },
  { code: 'DEL', name: 'Delhi', country: 'India' },
  { code: 'DAC', name: 'Dhaka', country: 'Bangladesh' },
  { code: 'KHI', name: 'Karachi', country: 'Pakistan' },
  { code: 'LHR', name: 'London Heathrow', country: 'United Kingdom' },
  { code: 'FRA', name: 'Frankfurt', country: 'Germany' },
  { code: 'CDG', name: 'Paris', country: 'France' },
  { code: 'AMS', name: 'Amsterdam', country: 'Netherlands' },
  { code: 'FCO', name: 'Rome', country: 'Italy' },
  { code: 'MAD', name: 'Madrid', country: 'Spain' },
  { code: 'NBO', name: 'Nairobi', country: 'Kenya' },
  { code: 'SIN', name: 'Singapore', country: 'Singapore' },
  { code: 'KUL', name: 'Kuala Lumpur', country: 'Malaysia' },
  { code: 'BKK', name: 'Bangkok', country: 'Thailand' },
  { code: 'NRT', name: 'Tokyo', country: 'Japan' },
  { code: 'SYD', name: 'Sydney', country: 'Australia' },
];

interface AirportAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: React.ReactNode;
  /** Which edge the suggestion list lines up with. Use 'end' for a field on the right. */
  align?: 'start' | 'end';
}

export default function AirportAutocomplete({ value, onChange, placeholder, label, align = 'start' }: AirportAutocompleteProps) {
  const inputId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState(value);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    if (!normalized) return AIRPORT_OPTIONS;
    return AIRPORT_OPTIONS.filter(
      (airport) =>
        airport.name.toLowerCase().includes(normalized) ||
        airport.code.toLowerCase().includes(normalized)
    );
  }, [searchTerm]);

  const handleSelect = (airport: AirportOption) => {
    const selectedValue = `${airport.name} (${airport.code})`;
    onChange(selectedValue);
    setSearchTerm(selectedValue);
    setIsOpen(false);
  };

  return (
    <div className="space-y-2 relative" ref={containerRef}>
      <label htmlFor={inputId} className="flex items-center gap-1.5 truncate text-sm font-bold text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        value={searchTerm}
        onFocus={() => setIsOpen(true)}
        onChange={(event) => {
          const nextValue = event.target.value;
          setSearchTerm(nextValue);
          onChange(nextValue);
          setIsOpen(true);
        }}
        placeholder={placeholder}
        className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-gray-900 transition placeholder:text-gray-400 focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
      />

      {isOpen && (
        <div className={`absolute z-50 mt-1 max-h-60 w-[min(18rem,78vw)] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl ${align === 'end' ? 'end-0' : 'start-0'}`}>
          {filteredOptions.length ? (
            filteredOptions.map((airport) => (
              <button
                key={airport.code}
                type="button"
                onClick={() => handleSelect(airport)}
                className="w-full px-4 py-3 text-left hover:bg-slate-50 active:scale-[0.99] transition-all duration-150 border-b border-slate-100 last:border-b-0"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{airport.name}</p>
                    <p className="text-xs text-gray-500">{airport.country}</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold tracking-wide text-emerald-800">
                    {airport.code}
                  </span>
                </div>
              </button>
            ))
          ) : (
            <div className="px-4 py-3 text-sm text-gray-500">No matching airports found.</div>
          )}
        </div>
      )}
    </div>
  );
}
