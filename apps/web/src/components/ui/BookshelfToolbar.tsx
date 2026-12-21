"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  FilterStatus,
  GroupOption,
  SortDirection,
  SortOption,
  ViewMode,
} from "@/types/book";
import {
  SettingsNight,
  ShelfSettingIcon,
  type SettingValue,
} from "./ShelfSettingsArt";
import { StatusBookmark, ShelfLens, SearchTrain } from "./ShelfToolsArt";
import { filterOptions } from "./StatusStamp";
import {
  RiArrowDownSLine,
  RiSortAsc,
  RiCheckLine,
  RiCloseLine,
  RiSortDesc,
} from "react-icons/ri";

type Props = {
  filterStatus: FilterStatus;
  statusCounts?: Record<FilterStatus, number>;
  searchQuery: string;
  sortOption: SortOption;
  sortDirection: SortDirection;
  groupOption: GroupOption;
  viewMode: ViewMode;
  onFilterChange: (status: FilterStatus) => void;
  onSearchChange: (query: string) => void;
  onSortChange: (option: SortOption) => void;
  onSortDirectionChange: (direction: SortDirection) => void;
  onGroupChange: (option: GroupOption) => void;
  onViewModeChange: (mode: ViewMode) => void;
};

type Choice<T extends SettingValue> = {
  value: T;
  label: string;
};

const sortOptions = [
  { value: "CREATED", label: "登録日" },
  { value: "TITLE", label: "タイトル" },
  { value: "RATING", label: "評価" },
  { value: "SALES_DATE", label: "発売日" },
] satisfies Choice<SortOption>[];

const groupOptions = [
  { value: "NONE", label: "なし" },
  { value: "AUTHOR", label: "著者" },
  { value: "PUBLISHER", label: "出版社" },
  { value: "SERIES", label: "シリーズ" },
] satisfies Choice<GroupOption>[];

function SettingsRow<T extends SettingValue>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="shelf-choices">
        {options.map(({ value: option, label }) => (
          <label key={option}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <ShelfSettingIcon value={option} />
            {label}
            {value === option && (
              <RiCheckLine className="choice-check" aria-hidden="true" />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const BookshelfToolbar = ({
  filterStatus,
  statusCounts,
  searchQuery,
  sortOption,
  sortDirection,
  groupOption,
  viewMode,
  onFilterChange,
  onSearchChange,
  onSortChange,
  onSortDirectionChange,
  onGroupChange,
  onViewModeChange,
}: Props) => {
  const isSalesDateSort = sortOption === "SALES_DATE";
  const [isDisplaySettingsOpen, setIsDisplaySettingsOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchHelpId = useId();
  const [searchFocused, setSearchFocused] = useState(false);
  useEffect(() => {
    // Mobile keyboards can pan the visual viewport without scrolling the page.
    const viewport = window.visualViewport;
    if (!searchFocused || !viewport) return;
    const root = document.documentElement;
    const alignHeader = () => {
      const top = viewport.scale === 1 ? Math.max(0, viewport.offsetTop) : 0;
      root.style.setProperty("--shelf-viewport-top", `${top}px`);
    };
    alignHeader();
    viewport.addEventListener("resize", alignHeader);
    viewport.addEventListener("scroll", alignHeader);
    return () => {
      viewport.removeEventListener("resize", alignHeader);
      viewport.removeEventListener("scroll", alignHeader);
      root.style.removeProperty("--shelf-viewport-top");
    };
  }, [searchFocused]);
  const settingsRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const closeSettings = () => panelRef.current?.close();
  const toggleSettings = () => {
    const panel = panelRef.current;
    if (!panel) return;
    if (panel.open) return closeSettings();
    if (window.matchMedia("(max-width: 799px)").matches) {
      panel.showModal();
    } else {
      panel.show();
    }
    setIsDisplaySettingsOpen(true);
  };
  const sortLabel = sortOptions.find(
    ({ value }) => value === sortOption,
  )?.label;
  const directionLabels =
    sortOption === "RATING"
      ? ["高い順", "低い順"]
      : sortOption === "TITLE"
        ? ["降順", "昇順"]
        : ["新しい順", "古い順"];
  const direction = directionLabels[sortDirection === "ASC" ? 1 : 0];
  const DirectionIcon = sortDirection === "ASC" ? RiSortAsc : RiSortDesc;
  const group = groupOptions.find(({ value }) => value === groupOption);
  const groupLabel = isSalesDateSort
    ? "月別"
    : group && group.value !== "NONE"
      ? `${group.label}別`
      : null;

  return (
    <section className="shelf-controls" aria-label="本棚の表示設定">
      <div
        className="shelf-markers"
        role="group"
        aria-label="読書ステータスで絞り込む"
      >
        {filterOptions.map(({ value, label, compact }) => (
          <button
            key={value}
            data-status={value}
            data-long-count={(statusCounts?.[value] ?? 0) >= 1000 || undefined}
            type="button"
            onClick={() => onFilterChange(value)}
            aria-pressed={filterStatus === value}
          >
            <StatusBookmark status={value} />
            <span className="sm:hidden">{compact ?? label}</span>
            <span className="hidden sm:inline">{label}</span>
            <span className="shelf-tally">
              {statusCounts?.[value]?.toLocaleString("ja-JP") ?? "–"}
              <span className="shelf-unit max-[64rem]:sr-only">冊</span>
            </span>
          </button>
        ))}
      </div>

      <div className="shelf-tools">
        <form
          className="shelf-find"
          role="search"
          aria-label="本棚内検索"
          onSubmit={(event) => {
            event.preventDefault();
            searchRef.current?.blur();
          }}
        >
          <ShelfLens />
          <span className="sr-only" id={searchHelpId}>
            タイトル、著者名、出版社、シリーズ、ISBNで絞り込めます
          </span>
          <input
            ref={searchRef}
            type="search"
            aria-label="本棚内検索"
            aria-describedby={searchHelpId}
            enterKeyHint="search"
            placeholder="本棚内を検索"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !event.nativeEvent.isComposing)
                onSearchChange("");
            }}
          />
          {!searchQuery && <SearchTrain />}
          {searchQuery && (
            <button
              type="button"
              aria-label="検索語を消す"
              className="shelf-clear"
              onClick={() => {
                onSearchChange("");
                searchRef.current?.focus();
              }}
            >
              <RiCloseLine aria-hidden="true" />
            </button>
          )}
        </form>
        <button
          ref={settingsRef}
          type="button"
          onClick={toggleSettings}
          aria-haspopup="dialog"
          aria-expanded={isDisplaySettingsOpen}
          aria-controls="bookshelf-display-settings"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeSettings();
          }}
          title="表示設定（並び順とまとめ方）"
          className="shelf-sort"
        >
          <DirectionIcon aria-hidden="true" />
          <span>
            並び順・まとめ方
            <small>
              {sortLabel}・{groupLabel ?? direction}
              {groupLabel && <span className="sr-only">・{direction}</span>}
            </small>
          </span>
          <RiArrowDownSLine
            aria-hidden="true"
            className={isDisplaySettingsOpen ? "rotate-180" : ""}
          />
        </button>
        <div className="shelf-modes" role="group" aria-label="表示形式">
          <button
            type="button"
            onClick={() => onViewModeChange("GRID")}
            aria-pressed={viewMode === "GRID"}
            aria-label="表紙をグリッド表示"
            title="表紙をグリッド表示"
          >
            <svg viewBox="0 0 26 26" aria-hidden="true">
              <path d="M3 2h8v9H3zm12 0h8v9h-8zM3 15h8v9H3z" />
              <path
                fill="currentColor"
                stroke="none"
                d="M19 13q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6Z"
              />
            </svg>
            <span>表紙</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("LIST")}
            aria-pressed={viewMode === "LIST"}
            aria-label="一覧表示"
            title="一覧表示"
          >
            <svg viewBox="0 0 26 26" aria-hidden="true">
              <path d="M2 3h6v8H2zm0 12h6v8H2zm10-10h12m-12 4h8m-8 8h12m-12 4h8" />
            </svg>
            <span>一覧</span>
          </button>
        </div>
      </div>

      <dialog
        ref={panelRef}
        id="bookshelf-display-settings"
        aria-labelledby="shelf-settings-title"
        className="shelf-settings"
        onClose={() => {
          setIsDisplaySettingsOpen(false);
          settingsRef.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeSettings();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") closeSettings();
        }}
      >
        <div className="settings-paper">
          <div className="settings-heading">
            <SettingsNight direction={sortDirection} />
            <h2 id="shelf-settings-title">並び順・まとめ方</h2>
            <button type="button" onClick={closeSettings} aria-label="閉じる">
              <RiCloseLine aria-hidden="true" />
            </button>
          </div>
          <div className="settings-fields">
            <SettingsRow<SortOption>
              legend="並べる基準"
              options={sortOptions}
              value={sortOption}
              onChange={onSortChange}
            />
            <SettingsRow<SortDirection>
              legend="並び順"
              options={[
                { value: "DESC", label: directionLabels[0] },
                { value: "ASC", label: directionLabels[1] },
              ]}
              value={sortDirection}
              onChange={onSortDirectionChange}
            />
            {isSalesDateSort ? (
              <div className="settings-auto" role="status">
                <span>まとめ方</span>
                <p>
                  <ShelfSettingIcon value="SALES_DATE" />
                  発売年月ごとに自動でまとめます
                </p>
              </div>
            ) : (
              <SettingsRow<GroupOption>
                legend="まとめ方"
                options={groupOptions}
                value={groupOption}
                onChange={onGroupChange}
              />
            )}
          </div>
          <div className="settings-finish">
            <button type="button" onClick={closeSettings}>
              本棚に戻る
              <RiArrowDownSLine aria-hidden="true" />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
};

export default BookshelfToolbar;
