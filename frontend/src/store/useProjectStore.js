import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  getAllProjects,
  createProject as createProjectAPI,
  updateProject as updateProjectAPI,
  deleteProject as deleteProjectAPI,
} from '../api/endpoints'

const useProjectStore = create(
  persist(
    (set, get) => ({
      projects: [],
      activeProjectId: null,
      loading: false,
      error: null,

      // Fetch projects from backend
      fetchProjects: async () => {
        set({ loading: true, error: null })
        try {
          const response = await getAllProjects()
          const fetchedProjects = response.data || []
          
          // Merge with existing projects to preserve frontend-only fields
          set((state) => {
            const mergedProjects = fetchedProjects.map((fetchedProject) => {
              const existingProject = state.projects.find((p) => p._id === fetchedProject._id)
              if (existingProject) {
                // Merge: backend data for core fields, preserve frontend-only fields
                return {
                  ...fetchedProject,
                  assetModelId: existingProject.assetModelId,
                  file: existingProject.file,
                  geometry: existingProject.geometry,
                  estimate: existingProject.estimate,
                  maintenance: existingProject.maintenance,
                }
              }
              return fetchedProject
            })
            
            // Add any projects that exist locally but not in backend (shouldn't happen, but safety)
            const localOnlyProjects = state.projects.filter(
              (localProject) => !fetchedProjects.find((fp) => fp._id === localProject._id)
            )
            
            return {
              projects: [...mergedProjects, ...localOnlyProjects],
              loading: false,
            }
          })
        } catch (error) {
          console.error('Error fetching projects:', error)
          set({ error: error.message, loading: false })
          // Fallback to localStorage if API fails
          const stored = JSON.parse(localStorage.getItem('testlabs-projects-storage') || '{}')
          if (stored.state?.projects) {
            set({ projects: stored.state.projects })
          }
        }
      },

      setActiveProject: (id) => {
        set({ activeProjectId: id })
      },

      // Create project via API
      addProject: async (projectData) => {
        set({ loading: true, error: null })
        try {
          const response = await createProjectAPI(projectData)
          const newProject = response.data
          set((state) => ({
            projects: [newProject, ...state.projects],
            activeProjectId: newProject._id,
            loading: false,
          }))
          return newProject
        } catch (error) {
          console.error('Error creating project:', error)
          set({ error: error.message, loading: false })
          throw error
        }
      },

      // Update project via API
      updateProject: async (id, updates) => {
        set({ loading: true, error: null })
        try {
          // Only send backend-compatible fields to API
          const backendUpdates = {
            title: updates.title,
            description: updates.description,
            regionCode: updates.regionCode,
            qualityTier: updates.qualityTier,
            status: updates.status,
          }
          
          // Remove undefined values
          Object.keys(backendUpdates).forEach(key => 
            backendUpdates[key] === undefined && delete backendUpdates[key]
          )

          // Update backend if there are backend-compatible fields
          if (Object.keys(backendUpdates).length > 0) {
            const response = await updateProjectAPI(id, backendUpdates)
            const updatedProject = response.data
            
            // Merge backend response with frontend-only fields (geometry, estimate, maintenance, assetModelId, file)
            let mergedProject
            set((state) => {
              const existingProject = state.projects.find((p) => p._id === id)
              mergedProject = {
                ...updatedProject,
                // Preserve frontend-only fields
                assetModelId: updates.assetModelId !== undefined ? updates.assetModelId : existingProject?.assetModelId,
                file: updates.file !== undefined ? updates.file : existingProject?.file,
                geometry: updates.geometry !== undefined ? updates.geometry : existingProject?.geometry,
                estimate: updates.estimate !== undefined ? updates.estimate : existingProject?.estimate,
                maintenance: updates.maintenance !== undefined ? updates.maintenance : existingProject?.maintenance,
              }
              
              return {
                projects: state.projects.map((project) =>
                  project._id === id ? mergedProject : project
                ),
                loading: false,
              }
            })
            return mergedProject
          } else {
            // Only frontend-only fields, update locally
            let mergedProject
            set((state) => {
              const existingProject = state.projects.find((p) => p._id === id)
              if (!existingProject) {
                console.warn('Project not found in store:', id)
                set({ loading: false })
                return state
              }
              
              mergedProject = {
                ...existingProject,
                ...updates,
                updatedAt: new Date().toISOString(),
              }
              
              console.log('Updating project locally:', { id, updates, mergedProject })
              
              return {
                projects: state.projects.map((project) =>
                  project._id === id ? mergedProject : project
                ),
                loading: false,
              }
            })
            return mergedProject
          }
        } catch (error) {
          console.error('Error updating project:', error)
          set({ error: error.message, loading: false })
          // Fallback: update local state even if API fails
          set((state) => {
            const existingProject = state.projects.find((p) => p._id === id)
            const mergedProject = {
              ...existingProject,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
            
            return {
              projects: state.projects.map((project) =>
                project._id === id ? mergedProject : project
              ),
            }
          })
        }
      },

      getActiveProject: () => {
        const state = get()
        return state.projects.find((p) => p._id === state.activeProjectId) || null
      },

      getProject: (id) => {
        const state = get()
        return state.projects.find((p) => p._id === id) || null
      },

      // Delete project via API
      deleteProject: async (id) => {
        set({ loading: true, error: null })
        try {
          await deleteProjectAPI(id)
          set((state) => ({
            projects: state.projects.filter((p) => p._id !== id),
            activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
            loading: false,
          }))
        } catch (error) {
          console.error('Error deleting project:', error)
          set({ error: error.message, loading: false })
          throw error
        }
      },
    }),
    {
      name: 'testlabs-projects-storage',
      // Only persist projects and activeProjectId, not loading/error states
      partialize: (state) => ({
        projects: state.projects,
        activeProjectId: state.activeProjectId,
      }),
    }
  )
)

export default useProjectStore
