"use client";

import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { RequestList } from "@/components/request-list";
import { SearchField } from "@/components/search-field";
import { StatusFilter } from "@/components/status-filter";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { searchRequests, type StatusFilterValue } from "@/lib/filter-requests";
import { formatCount } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type RequestBrowserProps = {
  requests: TrainingRequest[];
  locale: Locale;
  dictionary: Dictionary;
};

export function RequestBrowser({
  requests,
  locale,
  dictionary,
}: RequestBrowserProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilterValue>("all");

  const found = searchRequests(requests, query, locale);
  const visible =
    status === "all" ? found : found.filter((item) => item.status === status);

  function clearFilters() {
    setQuery("");
    setStatus("all");
  }

  return (
    <section className="mt-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <StatusFilter
          value={status}
          onChange={setStatus}
          requests={found}
          locale={locale}
          dictionary={dictionary}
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
        <RequestList requests={visible} locale={locale} dictionary={dictionary} />
      ) : (
        <EmptyState labels={dictionary.empty} onClear={clearFilters} />
      )}
    </section>
  );
}
