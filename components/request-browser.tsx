"use client";

import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { RequestList } from "@/components/request-list";
import { SearchField } from "@/components/search-field";
import { StatusFilter } from "@/components/status-filter";
import type { SavedDepartment } from "@/data/employees";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton } from "@/lib/button-styles";
import {
  filterByStatus,
  searchRequests,
  type StatusFilterValue,
} from "@/lib/filter-requests";
import { formatCount } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type RequestBrowserProps = {
  requests: TrainingRequest[];
  locale: Locale;
  dictionary: Dictionary;
  departments: SavedDepartment[];
  /** Supervisors, the manager and the admins have decisions to make. */
  canDecide: boolean;
};

export function RequestBrowser({
  requests,
  locale,
  dictionary,
  departments,
  canDecide,
}: RequestBrowserProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilterValue>("all");

  const found = searchRequests(requests, query, locale);
  const visible = filterByStatus(found, status);
  const waiting = filterByStatus(requests, "mine").length;

  function clearFilters() {
    setQuery("");
    setStatus("all");
  }

  return (
    <section className="mt-6">
      {canDecide && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 sm:px-5">
          <p className="font-medium">
            {waiting > 0
              ? formatCount(waiting, dictionary.waiting, locale)
              : dictionary.requests.duty.none}
          </p>
          {waiting > 0 && status !== "mine" && (
            <button
              type="button"
              onClick={() => setStatus("mine")}
              className={primaryButton}
            >
              {dictionary.requests.duty.open}
            </button>
          )}
        </div>
      )}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <StatusFilter
          value={status}
          onChange={setStatus}
          requests={found}
          locale={locale}
          dictionary={dictionary}
          canDecide={canDecide}
        />
        <SearchField
          value={query}
          onChange={setQuery}
          label={dictionary.filters.searchLabel}
          placeholder={dictionary.filters.searchPlaceholder}
        />
      </div>

      <p role="status" className="mt-6 mb-3 text-sm text-muted">
        {formatCount(visible.length, dictionary.results, locale)}
      </p>

      {visible.length > 0 ? (
        <RequestList
          requests={visible}
          locale={locale}
          dictionary={dictionary}
          departments={departments}
        />
      ) : (
        <EmptyState labels={dictionary.empty} onClear={clearFilters} />
      )}
    </section>
  );
}
