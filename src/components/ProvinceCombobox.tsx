"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { normalizeVietnamese, VIETNAM_PROVINCES } from "@/lib/provinces";

interface ProvinceComboboxProps {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  errorId?: string;
  placeholder?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export function ProvinceCombobox({
  id,
  name = "province",
  value,
  onChange,
  hasError = false,
  errorId,
  placeholder = "Chọn hoặc gõ để tìm tỉnh / thành phố",
  inputRef: externalInputRef,
}: ProvinceComboboxProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const resolvedInputRef = externalInputRef ?? internalInputRef;

  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [isFiltering, setIsFiltering] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const displayValue = isFiltering ? searchText : value;

  const filteredProvinces = useMemo(() => {
    if (!isFiltering || !searchText.trim()) {
      return VIETNAM_PROVINCES;
    }
    const normalizedQuery = normalizeVietnamese(searchText);
    return VIETNAM_PROVINCES.filter((province) =>
      normalizeVietnamese(province).includes(normalizedQuery)
    );
  }, [isFiltering, searchText]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsFiltering(false);
        setSearchText(value);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value]);

  function openDropdown() {
    setIsOpen(true);
    setHighlightedIndex(0);
  }

  function selectProvince(province: string) {
    onChange(province);
    setSearchText(province);
    setIsFiltering(false);
    setIsOpen(false);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const nextText = e.target.value;
    setSearchText(nextText);
    setIsFiltering(true);
    setIsOpen(true);
    setHighlightedIndex(0);

    if (!nextText.trim() && value) {
      onChange("");
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        openDropdown();
        return;
      }
      setHighlightedIndex((prev) =>
        filteredProvinces.length === 0
          ? 0
          : (prev + 1) % filteredProvinces.length
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        openDropdown();
        return;
      }
      setHighlightedIndex((prev) =>
        filteredProvinces.length === 0
          ? 0
          : (prev - 1 + filteredProvinces.length) % filteredProvinces.length
      );
    } else if (e.key === "Enter" && isOpen) {
      e.preventDefault();
      const target = filteredProvinces[highlightedIndex];
      if (target) {
        selectProvince(target);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setIsFiltering(false);
      setSearchText(value);
    }
  }

  const activeOptionId =
    isOpen && filteredProvinces[highlightedIndex]
      ? `${listboxId}-option-${highlightedIndex}`
      : undefined;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={resolvedInputRef}
          id={id}
          name={name}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-invalid={hasError}
          aria-describedby={errorId}
          value={displayValue}
          onFocus={() => {
            setIsFiltering(false);
            openDropdown();
          }}
          onClick={() => {
            if (!isOpen) {
              setIsFiltering(false);
              openDropdown();
            }
          }}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full rounded-xl border bg-white py-3 pl-4 pr-10 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
            hasError
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
              : "border-slate-300 focus:border-[#1B365D] focus:ring-[#1B365D]/15"
          }`}
        />

        <button
          type="button"
          tabIndex={-1}
          aria-label="Mở danh sách tỉnh thành"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (isOpen) {
              setIsOpen(false);
              setIsFiltering(false);
              setSearchText(value);
            } else {
              resolvedInputRef.current?.focus();
              setIsFiltering(false);
              openDropdown();
            }
          }}
          className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3.5 text-slate-400 hover:text-slate-600"
        >
          <svg
            className={`h-5 w-5 transition-transform duration-150 ${
              isOpen ? "rotate-180" : ""
            }`}
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-20 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
        >
          {filteredProvinces.length === 0 ? (
            <li className="px-4 py-2.5 text-sm text-slate-500">
              Không tìm thấy tỉnh / thành phố phù hợp
            </li>
          ) : (
            filteredProvinces.map((province, index) => {
              const isSelected = value === province;
              const isHighlighted = index === highlightedIndex;
              return (
                <li
                  key={province}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectProvince(province);
                  }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={`flex cursor-pointer items-center justify-between px-4 py-2.5 text-[15px] transition-colors ${
                    isSelected
                      ? "bg-[#1B365D]/10 font-semibold text-[#1B365D]"
                      : isHighlighted
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-700"
                  }`}
                >
                  <span>{province}</span>
                  {isSelected && (
                    <svg
                      className="h-4 w-4 shrink-0 text-[#1B365D]"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
