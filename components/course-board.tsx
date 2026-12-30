import { io } from "next/cache";
import { CourseRow } from "@/components/course-row";
import { ListMessage } from "@/components/list-message";
import type { Course } from "@/data/courses";
import type { Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { listCourses } from "@/lib/courses-db";
import { formatCount } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { getProfile } from "@/lib/profiles-db";
import { getToday } from "@/lib/validate-request";

type CourseBoardProps = { locale: Locale; dictionary: Dictionary };

/** Loads the available courses from the database on every visit. */
export async function CourseBoard({ locale, dictionary }: CourseBoardProps) {
  await io();

  let courses: Course[];
  let role: Role;
  try {
    const profile = await getProfile();
    if (!profile) throw new Error("Could not load courses: signed out");
    role = profile.role;
    courses = await listCourses(getToday());
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...dictionary.available.loadFailed} />;
  }
  if (courses.length === 0) {
    return <ListMessage role="status" {...dictionary.available.empty} />;
  }

  return (
    <section className="mt-8">
      <p className="mb-3 text-sm text-muted">
        {formatCount(courses.length, dictionary.courseResults, locale)}
      </p>
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
        {courses.map((course) => (
          <CourseRow
            key={course.id}
            course={course}
            role={role}
            locale={locale}
            dictionary={dictionary}
          />
        ))}
      </ul>
    </section>
  );
}
