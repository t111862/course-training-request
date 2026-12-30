"use client";

import type { ComponentProps } from "react";
import { useAddPopups } from "@/components/add-popups";
import type { CourseEditorRole } from "@/components/course-form";
import type { Course } from "@/data/courses";
import type { SavedDepartment } from "@/data/employees";

type ButtonProps = Omit<ComponentProps<"button">, "onClick" | "type">;

/** Opens the course popup, filled in. */
export function EditCourseButton({
  role,
  course,
  ...button
}: ButtonProps & { role: CourseEditorRole; course: Course }) {
  const { openCourse } = useAddPopups();
  return (
    <button {...button} type="button" onClick={() => openCourse(role, course)} />
  );
}

/** Opens the department popup, filled in. */
export function EditDepartmentButton({
  department,
  ...button
}: ButtonProps & { department: SavedDepartment }) {
  const { openDepartment } = useAddPopups();
  return (
    <button {...button} type="button" onClick={() => openDepartment(department)} />
  );
}
