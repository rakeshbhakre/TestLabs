import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Box, Container, useTheme, useMediaQuery, IconButton, CircularProgress } from '@mui/material'
import { Menu } from '@mui/icons-material'
import AppBar from '../components/Layout/AppBar'
import Sidebar from '../components/Layout/Sidebar'
import WorkflowStepper from './ProjectDetailsPage/components/WorkflowStepper'
import useProjectStore from '../store/useProjectStore'
import { getProjectById } from '../api/endpoints'
import ModelUploadTab from './ProjectDetailsPage/tabs/ModelUploadTab'
import ModelViewerTab from './ProjectDetailsPage/tabs/ModelViewerTab'
import GeometryAnalysisTab from './ProjectDetailsPage/tabs/GeometryAnalysisTab'
import BOQEstimationTab from './ProjectDetailsPage/tabs/BOQEstimationTab'
import MaintenanceAITab from './ProjectDetailsPage/tabs/MaintenanceAITab'
import ReportExportTab from './ProjectDetailsPage/tabs/ReportExportTab'

const tabs = {
  upload: ModelUploadTab,
  viewer: ModelViewerTab,
  analysis: GeometryAnalysisTab,
  estimation: BOQEstimationTab,
  maintenance: MaintenanceAITab,
  report: ReportExportTab,
}

export default function ProjectDetailsPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [activeTab, setActiveTab] = useState('upload')
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile)

  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const projects = useProjectStore((state) => state.projects)
  const setActiveProject = useProjectStore((state) => state.setActiveProject)
  const fetchProjects = useProjectStore((state) => state.fetchProjects)

  // Get current project from store - this will be reactive (must be declared before useEffects that use it)
  const currentProject = useProjectStore((state) => 
    state.projects.find((p) => p._id === projectId)
  )

  // Helper function to determine current step
  const getCurrentStep = (proj) => {
    if (!proj) return 'upload'
    if (proj.status === 'maintenance_active') return 'maintenance'
    if (proj.status === 'estimated' || proj.estimate) return 'estimation'
    if (proj.geometry || proj.status === 'analyzing') return 'analysis'
    if (proj.assetModelId) return 'analysis'
    return 'upload'
  }

  // Refresh project data periodically and after operations
  useEffect(() => {
    const refreshProject = async () => {
      if (projectId) {
        try {
          await fetchProjects()
          setRefreshKey((prev) => prev + 1)
        } catch (error) {
          console.error('Error refreshing project:', error)
        }
      }
    }

    // Refresh immediately and then every 5 seconds
    refreshProject()
    const interval = setInterval(refreshProject, 5000)

    return () => clearInterval(interval)
  }, [projectId, fetchProjects])

  // Load project on mount
  useEffect(() => {
    const loadProject = async () => {
      setLoading(true)
      try {
        // Check if project is in store
        const existingProject = projects.find((p) => p._id === projectId)
        
        // If not in store, fetch from API
        if (!existingProject) {
          const response = await getProjectById(projectId)
          const fetchedProject = response.data
          // Add to store
          useProjectStore.setState({
            projects: [...projects, fetchedProject],
          })
        }
        
        setActiveProject(projectId)
      } catch (error) {
        console.error('Error loading project:', error)
        navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }

    if (projectId) {
      loadProject()
    }
  }, [projectId, navigate, setActiveProject, projects])

  // Auto-navigate to appropriate tab based on project state
  useEffect(() => {
    if (!currentProject || loading) return

    // Determine which tab should be active based on workflow progress
    const currentStep = getCurrentStep(currentProject)
    const tabOrder = ['upload', 'viewer', 'analysis', 'estimation', 'maintenance', 'report']
    const currentTabIndex = tabOrder.indexOf(activeTab)
    const targetStepIndex = tabOrder.indexOf(currentStep)

    // Only auto-advance if we're behind, and user hasn't manually selected a tab that's ahead
    // This allows users to navigate forward manually without being pulled back
    if (targetStepIndex > currentTabIndex && activeTab === 'upload') {
      setActiveTab(currentStep)
    }
  }, [currentProject, loading])

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!currentProject) {
    return null
  }

  const ActiveTabComponent = tabs[activeTab] || ModelUploadTab

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar />
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {isMobile && (
          <IconButton
            onClick={() => setSidebarOpen(true)}
            sx={{ position: 'fixed', top: 70, left: 10, zIndex: 1300 }}
          >
            <Menu />
          </IconButton>
        )}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          project={currentProject}
        />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            overflow: 'auto',
            p: { xs: 2, md: 4 },
            ml: { md: 0 },
          }}
        >
          <Container maxWidth="xl">
            <WorkflowStepper project={currentProject} />
            <ActiveTabComponent 
              project={currentProject} 
              onNext={(tab) => setActiveTab(tab)}
            />
          </Container>
        </Box>
      </Box>
    </Box>
  )
}

