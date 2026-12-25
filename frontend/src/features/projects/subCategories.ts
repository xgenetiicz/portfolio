import type { ProjectCategory, SubProjectCategory } from "./types";

export const subCategoryOptions: Record<ProjectCategory, { value: SubProjectCategory; label: string }[]> = {
  SOFTWARE: [
    { value: "Java", label: "Java" },
    { value: "C", label: "C" },
  ],
  HARDWARE: [],
  OTHER: [],
};
