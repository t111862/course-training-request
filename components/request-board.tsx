import { io } from "next/cache";
import { ListMessage } from "@/components/list-message";
import { RequestBrowser } from "@/components/request-browser";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { listRequests } from "@/lib/requests-db";
import { translateCourse } from "@/lib/translate-course";

type RequestBoardProps = { locale: Locale; dictionary: Dictionary };

/** Loads the requests from the database on every visit. */
export async function RequestBoard({ locale, dictionary }: RequestBoardProps) {
  await io();

  let requests: TrainingRequest[];
  try {
    requests = await listRequests();
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...dictionary.home.loadFailed} />;
  }

  const translated = await Promise.all(
    requests.map((request) => translateCourse(request, locale)),
  );

  // The key clears old filters, so a new request is never hidden by them.
  return (
    <RequestBrowser
      key={requests[0]?.id}
      requests={translated}
      locale={locale}
      dictionary={dictionary}
    />
  );
}
