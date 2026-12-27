"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

interface DarkSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

interface MenuCoords {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  openUpward: boolean;
}

/**
 * Accessible custom select styled for dark-navy surfaces (#152e46).
 * Uses a fixed body portal so dropdown menus are never clipped by scroll
 * containers and never suffer from OS white-on-white native <option> bugs.
 */
export function DarkSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  ariaLabel,
  disabled = false,
  className = "",
}: DarkSelectProps) {
  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const [mounted, setMounted] = useState(false);

  const allItems = ["", ...options];

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const desiredHeight = Math.min(allItems.length * 36 + 12, 240);
    const openUpward = spaceBelow < 160 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      110,
      Math.min(desiredHeight, openUpward ? spaceAbove : spaceBelow)
    );

    setCoords({
      top: openUpward ? rect.top - 4 : rect.bottom + 4,
      left: rect.left,
      width: rect.width,
      maxHeight,
      openUpward,
    });
  }, [allItems.length]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();

    const handleScrollOrResize = () => updatePosition();
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const selectedIdx = allItems.indexOf(value);
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, value]);

  const commitSelection = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (
        event.key === "Enter" ||
        event.key === " " ||
        event.key === "ArrowDown" ||
        event.key === "ArrowUp"
      ) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % allItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + allItems.length) % allItems.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(allItems.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const chosen = allItems[activeIndex];
      if (chosen !== undefined) {
        commitSelection(chosen);
      }
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  const displayLabel = value || placeholder;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel || placeholder}
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-sm border bg-[#152e46] px-2.5 py-1.5 text-left text-xs transition-colors focus:border-[#ff8500] focus:outline-none focus:ring-2 focus:ring-[#ff8500]/35 disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer ${
          open ? "border-[#ff8500]" : "border-white/20 hover:border-white/40"
        } ${value ? "text-white" : "text-slate-300"} ${className}`}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#ff9e33] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {mounted && open && coords
        ? createPortal(
            <ul
              ref={menuRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel || placeholder}
              style={{
                position: "fixed",
                left: coords.left,
                width: coords.width,
                maxHeight: coords.maxHeight,
                ...(coords.openUpward
                  ? { bottom: window.innerHeight - coords.top }
                  : { top: coords.top }),
              }}
              className="z-[100] overflow-y-auto rounded-md border border-white/20 bg-[#152e46] p-1 text-xs shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
            >
              {allItems.map((item, idx) => {
                const isSelected = item === value;
                const isActive = idx === activeIndex;
                const label = item === "" ? placeholder : item;

                return (
                  <li
                    key={item || "__placeholder__"}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitSelection(item);
                    }}
                    className={`flex items-center justify-between gap-2 rounded-sm px-2.5 py-2 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#ff8500] font-semibold text-[#062442]"
                        : isActive
                          ? "bg-white/12 text-white"
                          : item === ""
                            ? "text-slate-300 hover:bg-white/10 hover:text-white"
                            : "text-slate-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="leading-snug">{label}</span>
                    {isSelected && item !== "" ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#062442]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </li>
                );
              })}
            </ul>,
            document.body
          )
        : null}
    </>
  );
}
