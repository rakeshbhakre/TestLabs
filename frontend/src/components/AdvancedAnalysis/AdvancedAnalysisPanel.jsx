import { useState } from 'react'
import { Box, Card, CardContent, Typography, Button, Grid, Alert, Tabs, Tab, CircularProgress } from '@mui/material'
import { Science, Architecture, Waves, Home, Lightbulb, VolumeUp, Accessibility, TrendingUp, Nature, Headset } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { runAdvancedAnalysis } from '../../api/endpoints'
import AnalysisCard from './AnalysisCard'
import NestedDataCard from './NestedDataCard'

export default function AdvancedAnalysisPanel({ assetModelId, isLoading }) {
  const [analysis, setAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const { enqueueSnackbar } = useSnackbar()

  const handleAnalyze = async () => {
    if (!assetModelId) {
      enqueueSnackbar('Please upload and analyze model first', { variant: 'warning' })
      return
    }

    setAnalyzing(true)
    try {
      const response = await runAdvancedAnalysis(assetModelId)
      setAnalysis(response.data.analysis)
      enqueueSnackbar('Advanced analysis completed successfully!', { variant: 'success' })
    } catch (error) {
      enqueueSnackbar(error.message || 'Failed to run analysis', { variant: 'error' })
    } finally {
      setAnalyzing(false)
    }
  }

  if (isLoading || !assetModelId) {
    return (
      <Card>
        <CardContent>
          <Typography color="text.secondary">
            {isLoading ? 'Loading...' : 'Please complete geometry analysis first'}
          </Typography>
        </CardContent>
      </Card>
    )
  }

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom fontWeight={600}>
            Advanced Building Analysis
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Comprehensive analysis including structural, thermal, acoustic, and more.
          </Typography>

          <Button
            variant="contained"
            startIcon={analyzing ? <CircularProgress size={20} /> : <Science />}
            onClick={handleAnalyze}
            disabled={analyzing}
          >
            {analyzing ? 'Running Analysis...' : 'Run Advanced Analysis'}
          </Button>
        </CardContent>
      </Card>

      {analyzing && <Alert severity="info">Processing comprehensive analysis...</Alert>}

      {analysis && (
        <Box>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="scrollable" scrollButtons="auto">
              <Tab label="Structural" icon={<Architecture />} iconPosition="start" />
              <Tab label="Thermal" icon={<Waves />} iconPosition="start" />
              <Tab label="Interior" icon={<Home />} iconPosition="start" />
              <Tab label="Materials" icon={<Science />} iconPosition="start" />
              <Tab label="Lighting" icon={<Lightbulb />} iconPosition="start" />
              <Tab label="Acoustic" icon={<VolumeUp />} iconPosition="start" />
              <Tab label="Accessibility" icon={<Accessibility />} iconPosition="start" />
              <Tab label="Growth" icon={<TrendingUp />} iconPosition="start" />
              <Tab label="Environment" icon={<Nature />} iconPosition="start" />
              <Tab label="AR/VR" icon={<Headset />} iconPosition="start" />
            </Tabs>
          </Box>

          {/* Structural Analysis */}
          {tabValue === 0 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <NestedDataCard
                  title="Load Bearing"
                  icon={Architecture}
                  data={analysis.structural?.loadBearing}
                  color="error"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <NestedDataCard
                  title="Stability"
                  icon={Architecture}
                  data={analysis.structural?.stability}
                  color="error"
                />
              </Grid>
            </Grid>
          )}

          {/* Thermal Analysis */}
          {tabValue === 1 && (
            <AnalysisCard
              title="Thermal Performance"
              icon={Waves}
              data={analysis.thermal}
              color="warning"
            />
          )}

          {/* Interior Optimization */}
          {tabValue === 2 && (
            <AnalysisCard
              title="Interior Layout"
              icon={Home}
              data={analysis.interior}
              color="info"
            />
          )}

          {/* Materials */}
          {tabValue === 3 && (
            <AnalysisCard
              title="Material Estimation"
              icon={Science}
              data={analysis.materials}
              color="secondary"
            />
          )}

          {/* Lighting */}
          {tabValue === 4 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <NestedDataCard
                  title="Daylight Analysis"
                  icon={Lightbulb}
                  data={analysis.lighting?.daylight}
                  color="warning"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Lighting Metrics
                    </Typography>
                    {analysis.lighting && Object.entries(analysis.lighting)
                      .filter(([k]) => !['daylight', 'windowToWallRatio'].includes(k))
                      .map(([key, value]) => (
                        <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2">{key}</Typography>
                          <Typography variant="body2" fontWeight={600}>
                            {String(value)}
                          </Typography>
                        </Box>
                      ))}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Acoustic */}
          {tabValue === 5 && (
            <AnalysisCard
              title="Acoustic Analysis"
              icon={VolumeUp}
              data={analysis.acoustic}
              color="success"
            />
          )}

          {/* Accessibility */}
          {tabValue === 6 && (
            <AnalysisCard
              title="Accessibility & Safety"
              icon={Accessibility}
              data={analysis.accessibility}
              color="primary"
            />
          )}

          {/* Growth Planning */}
          {tabValue === 7 && (
            <AnalysisCard
              title="Growth Planning"
              icon={TrendingUp}
              data={analysis.growth}
              color="success"
            />
          )}

          {/* Environmental */}
          {tabValue === 8 && (
            <AnalysisCard
              title="Environmental Impact"
              icon={Nature}
              data={analysis.environmental}
              color="success"
            />
          )}

          {/* AR/VR */}
          {tabValue === 9 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <NestedDataCard
                  title="VR Walkthrough"
                  icon={Headset}
                  data={analysis.arMetrics?.walkthrough}
                  color="info"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <NestedDataCard
                  title="VR Scale Performance"
                  icon={Headset}
                  data={analysis.arMetrics?.vrScale}
                  color="info"
                />
              </Grid>
            </Grid>
          )}
        </Box>
      )}
    </Box>
  )
}
