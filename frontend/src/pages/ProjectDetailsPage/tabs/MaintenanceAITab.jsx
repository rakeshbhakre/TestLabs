import { useState, useCallback, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Tabs,
  Tab,
  Alert,
} from '@mui/material'
import {
  Send,
  Psychology,
} from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { streamSensorData, predictMaintenance } from '../../../api/endpoints'
import useProjectStore from '../../../store/useProjectStore'
import HealthGauge from '../../../components/Common/HealthGauge'
import SensorHistoryChart from '../../../components/Charts/SensorHistoryChart'

// PIM Components
import usePIMStore from '/src/store/pimStore'
import { GLBViewer } from '../../../components/pim/GLBViewer'
import { SensorSliders } from '../../../components/pim/SensorSliders'
import { HealthDashboard } from '../../../components/pim/HealthDashboard'
import { AlertsCenter } from '../../../components/pim/AlertsCenter'
import { CostEstimation } from '../../../components/pim/CostEstimation'
import { MaintenancePlanner } from '../../../components/pim/MaintenancePlanner'
import { ReportGenerator } from '../../../components/pim/ReportGenerator'
import { GeometryPanel } from '../../../components/pim/GeometryPanel'

export default function MaintenanceAITab({ project }) {
  const [sensorValues, setSensorValues] = useState({
    tempC: 25,
    humidity: 50,
    vibration: 0.3,
    crackScore: 0.1,
  })
  const [sending, setSending] = useState(false)
  const [predicting, setPredicting] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const { enqueueSnackbar } = useSnackbar()
  const updateProject = useProjectStore((state) => state.updateProject)
  const fetchProjects = useProjectStore((state) => state.fetchProjects)

  // PIM Store
  const { model, modelUrl, setModel, updateModelGeometry } = usePIMStore()

  // Load existing model from project
  useEffect(() => {
    if (project?.assetModelId && !modelUrl) {
      const modelFileUrl = `/api/model-file/${project.assetModelId}`
      // Just set the URL - geometry analysis will happen in GLBViewer
      setModel(null, modelFileUrl)
    }
  }, [project?.assetModelId, modelUrl, setModel])

  const handleSendReading = async () => {
    if (!modelUrl) {
      enqueueSnackbar('Please wait for the model to load', { variant: 'warning' })
      return
    }

    setSending(true)
    try {
      const response = await streamSensorData(
        project._id,
        project.assetModelId,
        sensorValues
      )

      // Update maintenance data in project
      const currentMaintenance = project.maintenance || {
        readings: [],
        prediction: null,
        alerts: [],
      }

      await updateProject(project._id, {
        maintenance: {
          ...currentMaintenance,
          readings: [
            ...(currentMaintenance.readings || []),
            {
              ...sensorValues,
              at: new Date().toISOString(),
            },
          ],
        },
        status: 'maintenance_active',
      })

      // Refresh projects to get latest data
      await fetchProjects()

      enqueueSnackbar('Sensor reading sent successfully', { variant: 'success' })
    } catch (error) {
      enqueueSnackbar(error.message || 'Failed to send sensor reading', { variant: 'error' })
    } finally {
      setSending(false)
    }
  }

  const handlePredict = async () => {
    if (!modelUrl) {
      enqueueSnackbar('Please wait for the model to load', { variant: 'warning' })
      return
    }

    setPredicting(true)
    try {
      const response = await predictMaintenance(project._id)
      enqueueSnackbar('Prediction completed successfully', { variant: 'success' })
    } catch (error) {
      enqueueSnackbar(error.message || 'Failed to run prediction', { variant: 'error' })
    } finally {
      setPredicting(false)
    }
  }

  const handleAnalysisComplete = useCallback((analysis, meshes) => {
    if (modelUrl) {
      const updatedModel = {
        ...model,
        geometry: analysis,
        meshes,
      }
      setModel(updatedModel, modelUrl)
    }
  }, [model, modelUrl, setModel])

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue)
  }

  return (
    <Box>
      <Typography variant="h5" mb={3}>AI-Powered Maintenance</Typography>

      {!project?.assetModelId && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          No 3D model found for this project. Please upload a model in the Model Upload tab first.
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column - Main Content */}
        <Grid item xs={12} lg={8}>
          {/* 3D Viewer */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" mb={2}>3D Infrastructure Viewer</Typography>
              <Box sx={{ height: 400 }}>
                <GLBViewer url={modelUrl} onAnalysisComplete={handleAnalysisComplete} />
              </Box>
            </CardContent>
          </Card>
          <Box mb={3}>
            <HealthDashboard />
          </Box>

          {/* Tabbed Content */}
          <Card>
            <CardContent>
              <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 2 }}>
                <Tab label="Alerts" value="alerts" />
                <Tab label="Maintenance" value="maintenance" />
              </Tabs>

              <Box sx={{ mt: 2 }}>
                {activeTab === 'overview' && <GeometryPanel />}
                {activeTab === 'alerts' && <AlertsCenter />}
                {activeTab === 'maintenance' && <MaintenancePlanner />}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column - Sidebar */}
        <Grid item xs={12} lg={4}>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <SensorSliders />
            </CardContent>
          </Card>

          <Box mb={3}>
            <ReportGenerator />
          </Box>

          {/* Legacy Sensor Controls */}
          <Card>
            
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

