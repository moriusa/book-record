"use client";

import { useId, useRef, useState } from "react";
import {
  FilterStatus,
  GroupOption,
  SortDirection,
  SortOption,
  ViewMode,
} from "@/types/book";
import type { IconType } from "react-icons";
import {
  RiArrowDownSLine,
  RiSortAsc,
  RiBook2Line,
  RiCalendarLine,
  RiStarLine,
  RiTimeLine,
  RiBuilding2Line,
  RiQuillPenLine,
  RiSubtractLine,
  RiCheckLine,
  RiLayoutGridLine,
  RiListUnordered,
  RiSearchLine,
  RiCloseLine,
  RiSortDesc,
  RiStackLine,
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

const filterOptions = [
  { value: "ALL", label: "すべて" },
  { value: "WANT_TO_READ", label: "読みたい" },
  { value: "READING", label: "読んでいる", compact: "読書中" },
  { value: "COMPLETED", label: "読み終わった", compact: "読了" },
  { value: "ON_HOLD", label: "積読" },
] satisfies { value: FilterStatus; label: string; compact?: string }[];

type Choice<T extends string> = {
  value: T;
  label: string;
  icon: IconType;
};

const sortOptions = [
  { value: "CREATED", label: "登録日", icon: RiTimeLine, summary: "登録順" },
  {
    value: "TITLE",
    label: "タイトル",
    icon: RiBook2Line,
    summary: "タイトル順",
  },
  { value: "RATING", label: "評価", icon: RiStarLine, summary: "評価順" },
  {
    value: "SALES_DATE",
    label: "発売日",
    icon: RiCalendarLine,
    summary: "発売日順",
  },
] satisfies (Choice<SortOption> & { summary: string })[];

const groupOptions = [
  { value: "NONE", label: "なし", icon: RiSubtractLine },
  { value: "AUTHOR", label: "著者", icon: RiQuillPenLine },
  { value: "PUBLISHER", label: "出版社", icon: RiBuilding2Line },
  { value: "SERIES", label: "シリーズ", icon: RiStackLine },
] satisfies Choice<GroupOption>[];

function SettingsRow<T extends string>({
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
        {options.map(({ value: option, label, icon: Icon }) => (
          <label key={option}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <Icon aria-hidden="true" />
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
  const settingsRef = useRef<HTMLButtonElement>(null);
  const closeSettings = () => {
    setIsDisplaySettingsOpen(false);
    settingsRef.current?.focus();
  };
  const sortLabel = sortOptions.find(
    ({ value }) => value === sortOption,
  )?.summary;
  const directionLabels =
    sortOption === "RATING"
      ? ["高い順", "低い順"]
      : sortOption === "TITLE"
        ? ["降順", "昇順"]
        : ["新しい順", "古い順"];
  const DirectionIcon = sortDirection === "ASC" ? RiSortAsc : RiSortDesc;
  const groupLabel = groupOptions.find(
    ({ value }) => value === groupOption,
  )?.label;

  return (
    <section className="shelf-controls" aria-label="本棚の表示設定">
      <div
        className="shelf-markers"
        role="group"
        aria-label="読書ステータスで絞り込む"
      >
        {filterOptions.map(({ value, label, compact }, index) => (
          <button
            key={value}
            type="button"
            onClick={() => onFilterChange(value)}
            aria-pressed={filterStatus === value}
          >
            <span
              className="shelf-stamp"
              aria-hidden="true"
              style={{
                maskPosition: `${(index * 100) / (filterOptions.length - 1)}% center`,
              }}
            />
            <span className="sm:hidden">{compact ?? label}</span>
            <span className="hidden sm:inline">{label}</span>
            <span className="shelf-tally">
              {statusCounts?.[value]?.toLocaleString("ja-JP") ?? "–"}
              <span className="sr-only">冊</span>
            </span>
          </button>
        ))}
      </div>

      <div className="shelf-tools">
        <div className="shelf-find">
          <RiSearchLine aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            aria-label="本棚内検索"
            enterKeyHint="search"
            placeholder="本棚内検索"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !event.nativeEvent.isComposing)
                onSearchChange("");
            }}
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="検索語を消す"
              onClick={() => {
                onSearchChange("");
                searchRef.current?.focus();
              }}
            >
              <RiCloseLine aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          ref={settingsRef}
          type="button"
          onClick={() => setIsDisplaySettingsOpen((open) => !open)}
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
            {sortLabel}
            <span className="sr-only">
              {directionLabels[sortDirection === "ASC" ? 1 : 0]}・表示設定
            </span>
            {groupOption !== "NONE" && <small>{groupLabel}ごと</small>}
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
            aria-label="グリッド表示"
            title="グリッド表示"
          >
            <RiLayoutGridLine aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("LIST")}
            aria-pressed={viewMode === "LIST"}
            aria-label="リスト表示"
            title="リスト表示"
          >
            <RiListUnordered aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="bookshelf-display-settings"
        hidden={!isDisplaySettingsOpen}
        className="shelf-settings"
        onKeyDown={(event) => {
          if (event.key === "Escape") closeSettings();
        }}
      >
        <div className="settings-heading">
          <svg viewBox="0 0 26 39" aria-hidden="true">
            <path fill="var(--color-ribbon)" d="M0 0h26v39l-13-7-13 7z" />
            <path
              fill="#fff1c6"
              d="M13 6q1 10 8 11-7 1-8 11-1-10-8-11 7-1 8-11"
            />
          </svg>
          <h2>表示設定</h2>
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
              { value: "DESC", label: directionLabels[0], icon: RiSortDesc },
              { value: "ASC", label: directionLabels[1], icon: RiSortAsc },
            ]}
            value={sortDirection}
            onChange={onSortDirectionChange}
          />
          {isSalesDateSort ? (
            <div className="settings-auto" role="status">
              <span>まとめ方</span>
              <p>
                <RiCalendarLine aria-hidden="true" />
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
      </div>
    </section>
  );
};

export default BookshelfToolbar;
