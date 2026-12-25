import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProjectCard from "./ProjectCard";
import AddProjectModal from "./AddProjectModal";
import EditProjectModal from "./EditProjectModal";
import ViewProjectModal from "./ViewProjectModal";
import { getProjects, deleteProject } from "./api";
import type { ProjectDTO, ProjectCategory, SubProjectCategory } from "./types";
import { subCategoryOptions } from "./subCategories";
import FabButton from "../../components/FabButton";
import { useAuth } from "../auth/AuthContext";

const categoryFilters: { value: ProjectCategory; label: string }[] = [
  { value: "SOFTWARE", label: "Software" },
  { value: "HARDWARE", label: "Hardware" },
  { value: "OTHER", label: "Other" },
];

export default function ProjectsPage() {
  const { isAuthenticated } = useAuth();
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectDTO | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get("category") as ProjectCategory | null;
  const activeSubCategory = searchParams.get("sub") as SubProjectCategory | null;

  function loadProjects() {
    setIsLoading(true);
    setError(null);
    getProjects()
      .then(function handleProjects(fetchedProjects) {
        setProjects(fetchedProjects);
      })
      .catch(function handleError() {
        setError("Could not load projects - could be empty.");
      })
      .finally(function stopLoading() {
        setIsLoading(false);
      });
  }

  useEffect(loadProjects, []);

  async function handleDelete(projectId: number) {
    const confirmed = window.confirm("Are you sure that you want to delete this project?.");
    if (!confirmed) return;

    try {
      await deleteProject(projectId);
      setProjects(function removeDeleted(currentProjects) {
        return currentProjects.filter(function keepOthers(project) {
          return project.projectId !== projectId;
        });
      });
    } catch {
      setError("Could not delete project");
    }
  }

  function handleCategoryClick(category: ProjectCategory) {
    setSearchParams(function updateParams(prev) {
      const next = new URLSearchParams(prev);
      if (activeCategory === category) next.delete("category");
      else next.set("category", category);
      next.delete("sub");
      return next;
    });
  }

  function handleSubCategoryClick(subCategory: SubProjectCategory) {
    setSearchParams(function updateParams(prev) {
      const next = new URLSearchParams(prev);
      if (activeSubCategory === subCategory) next.delete("sub");
      else next.set("sub", subCategory);
      return next;
    });
  }

  const filteredProjects = projects.filter(function matchesFilters(project) {
    if (activeCategory && project.projectCategory !== activeCategory) return false;
    if (activeSubCategory && project.subProjectCategory !== activeSubCategory) return false;
    return true;
  });

  const hasSubCategories = activeCategory !== null && subCategoryOptions[activeCategory]?.length > 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 font-mono">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text">Projects</h1>
        {isAuthenticated && (
          <FabButton onClick={() => setIsAddModalOpen(true)} aria-label="Create project">
            +
          </FabButton>
        )}
      </div>

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      <div className={`flex gap-2 justify-center ${hasSubCategories ? "mb-16" : "mb-6"}`}>
        {categoryFilters.map(function renderFilter(filter) {
          const isSelected = activeCategory === filter.value;
          const subCategories = subCategoryOptions[filter.value];
          return (
            <div key={filter.value} className="relative">
              <button
                type="button"
                onClick={() => handleCategoryClick(filter.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  isSelected ? "border-accent bg-accent text-bg" : "border-line text-muted hover:border-accent hover:text-accent"
                }`}
              >
                {filter.label}
              </button>

              {isSelected && subCategories.length > 0 && (
                <div className="absolute left-1/2 top-full mt-2 flex -translate-x-1/2 gap-2">
                  {subCategories.map(function renderSubFilter(sub) {
                    const isSubSelected = activeSubCategory === sub.value;
                    return (
                      <button
                        key={sub.value}
                        type="button"
                        onClick={() => handleSubCategoryClick(sub.value)}
                        className={`rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                          isSubSelected ? "border-accent bg-accent text-bg" : "border-line text-muted hover:border-accent hover:text-accent"
                        }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && <p className="text-muted"></p>}
        {!isLoading && filteredProjects.length === 0 && (
          <p className="text-muted">No projects yet</p>
        )}
        {filteredProjects.map(function renderProject(project) {
          return (
            <ProjectCard
              key={project.projectId}
              project={project}
              isFeatured={project.isFeatured}
              onDelete={isAuthenticated ? handleDelete : undefined}
              onEdit={isAuthenticated ? setEditingProject : undefined}
              onView={setSelectedProject}
            />
          );
        })}
      </section>

      {isAddModalOpen && (
        <AddProjectModal
          onClose={() => setIsAddModalOpen(false)}
          onCreated={loadProjects}
        />
      )}

      {editingProject && (
        <EditProjectModal
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onUpdated={loadProjects}
        />
      )}

      {selectedProject && (
        <ViewProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </main>
  );
}