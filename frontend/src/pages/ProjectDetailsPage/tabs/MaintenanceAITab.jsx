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
  Slider,
  Divider,
} from '@mui/material'
import {
  Send,
  Psychology,
  Thermostat,
  Opacity,
  Vibration,
  Construction,
} from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { streamSensorData, predictMaintenance } from '../../../api/endpoints'
import useProjectStore from '../../../store/useProjectStore'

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
                <Tab label="Overview" value="overview" />
                <Tab label="Alerts" value="alerts" />
                <Tab label="Maintenance" value="maintenance" />
              </Tabs>

              <Box sx={{ mt: 2 }}>
                {activeTab === 'overview' && (
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <GeometryPanel />
                    </Grid>
                    <Grid item xs={12}>
                      <CostEstimation />
                    </Grid>
                  </Grid>
                )}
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

          {/* Live Sensor Feed — stream readings to backend & run AI prediction */}
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6">Live Sensor Feed</Typography>
                <Typography
                  variant="caption"
                  sx={{ bgcolor: 'success.main', color: 'white', px: 1, py: 0.5, borderRadius: 1 }}
                >
                  Backend Stream
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" mb={2}>
                Push simulated IoT readings to the maintenance pipeline and run the failure-risk
                prediction.
              </Typography>

              <Box mb={2}>
                <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                  <Thermostat fontSize="small" color="warning" />
                  <Typography variant="body2">Temperature</Typography>
                  <Typography variant="body2" fontWeight={600} ml="auto">
                    {sensorValues.tempC} °C
                  </Typography>
                </Box>
                <Slider
                  value={sensorValues.tempC}
                  onChange={(_, v) => setSensorValues((s) => ({ ...s, tempC: v }))}
                  min={-10}
                  max={60}
                  step={1}
                  size="small"
                  color="warning"
                />
              </Box>

              <Box mb={2}>
                <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                  <Opacity fontSize="small" color="info" />
                  <Typography variant="body2">Humidity</Typography>
                  <Typography variant="body2" fontWeight={600} ml="auto">
                    {sensorValues.humidity} %
                  </Typography>
                </Box>
                <Slider
                  value={sensorValues.humidity}
                  onChange={(_, v) => setSensorValues((s) => ({ ...s, humidity: v }))}
                  min={0}
                  max={100}
                  step={1}
                  size="small"
                  color="info"
                />
              </Box>

              <Box mb={2}>
                <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                  <Vibration fontSize="small" color="success" />
                  <Typography variant="body2">Vibration</Typography>
                  <Typography variant="body2" fontWeight={600} ml="auto">
                    {sensorValues.vibration.toFixed(2)}
                  </Typography>
                </Box>
                <Slider
                  value={sensorValues.vibration}
                  onChange={(_, v) => setSensorValues((s) => ({ ...s, vibration: v }))}
                  min={0}
                  max={1.2}
                  step={0.01}
                  size="small"
                  color="success"
                />
              </Box>

              <Box mb={2}>
                <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                  <Construction fontSize="small" color="error" />
                  <Typography variant="body2">Crack Score</Typography>
                  <Typography variant="body2" fontWeight={600} ml="auto">
                    {sensorValues.crackScore.toFixed(2)}
                  </Typography>
                </Box>
                <Slider
                  value={sensorValues.crackScore}
                  onChange={(_, v) => setSensorValues((s) => ({ ...s, crackScore: v }))}
                  min={0}
                  max={1}
                  step={0.01}
                  size="small"
                  color="error"
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={1}>
                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<Send />}
                    onClick={handleSendReading}
                    disabled={sending || !project?.assetModelId}
                  >
                    {sending ? 'Sending…' : 'Send Reading'}
                  </Button>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Psychology />}
                    onClick={handlePredict}
                    disabled={predicting || !project?.assetModelId}
                  >
                    {predicting ? 'Predicting…' : 'Run AI Prediction'}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

