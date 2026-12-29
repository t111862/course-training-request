"use client";

import type { ComponentProps } from "react";
import { useAddPopups } from "@/components/add-popups";
import type { Course } from "@/data/courses";

type RequestButtonProps = Omit<ComponentProps<"button">, "onClick" | "type"> & {
  course?: Course;
};

/** Opens the course request popup. */
export function RequestButton({ course, ...button }: RequestButtonProps) {
  const { openRequest } = useAddPopups();
  return (
    <button {...button} type="button" onClick={() => openRequest(course)} />
  );
}
