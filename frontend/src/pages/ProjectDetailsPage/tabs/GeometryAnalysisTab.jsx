// ProjectDetailsPage/tabs/GeometryAnalysisTab.jsx
import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Alert,
  alpha,
  Divider,
} from '@mui/material'
import { Analytics, TrendingUp, ArrowForward } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { analyzeModel } from '../../../api/endpoints'
import useProjectStore from '../../../store/useProjectStore'
import MetricChart from '../../../components/Charts/MetricChart'
import { GridSkeleton } from '../../../components/Common/LoadingSkeleton'
import { formatNumber } from '../../../utils/formatters'
import AdvancedAnalysisPanel from '../../../components/AdvancedAnalysis/AdvancedAnalysisPanel'

const StatCard = ({ title, value, unit, icon: Icon, color = 'primary' }) => (
  <Card sx={{ height: '100%', border: '1px solid', borderColor: 'divider' }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500} textTransform="uppercase" letterSpacing={0.5}>
          {title}
        </Typography>
        {Icon && (
          <Box
            sx={{
              p: 0.75,
              borderRadius: 1.5,
              bgcolor: (theme) => alpha(theme.palette[color].main, 0.1),
            }}
          >
            <Icon sx={{ fontSize: 18, color: `${color}.main` }} />
          </Box>
        )}
      </Box>
      <Typography variant="h4" fontWeight={700} color="text.primary">
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {unit}
      </Typography>
    </CardContent>
  </Card>
)

export default function GeometryAnalysisTab({ project: projectProp, onNext }) {
  const { projectId } = useParams()
  const [analyzing, setAnalyzing] = useState(false)
  const { enqueueSnackbar } = useSnackbar()
  const updateProject = useProjectStore((state) => state.updateProject)
  const fetchProjects = useProjectStore((state) => state.fetchProjects)

  const projectFromStore = useProjectStore((state) => state.projects.find((p) => p._id === projectId))
  const project = projectFromStore || projectProp

  const handleAnalyze = async () => {
    if (!project.assetModelId) {
      enqueueSnackbar('Please upload a model first', { variant: 'warning' })
      return
    }

    setAnalyzing(true)
    try {
      await updateProject(project._id, { status: 'analyzing' })
      const response = await analyzeModel(project.assetModelId)

      await updateProject(project._id, {
        geometry: response.data.geometry,
        status: 'draft',
      })

      await fetchProjects()

      enqueueSnackbar('Model analyzed successfully', { variant: 'success' })

      if (onNext) {
        setTimeout(() => {
          onNext('estimation')
        }, 1000)
      }
    } catch (error) {
      enqueueSnackbar(error.message || 'Failed to analyze model', { variant: 'error' })
      await updateProject(project._id, { status: 'draft' })
    } finally {
      setAnalyzing(false)
    }
  }

  const geometry = project.geometry

  return (
    <Box>
      {/* Action Card */}
      <Card sx={{ mb: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'start', gap: 2, mb: 3 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: (theme) => alpha(theme.palette.info.main, 0.1),
              }}
            >
              <Analytics sx={{ fontSize: 28, color: 'info.main' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                Geometry Analysis
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Extract geometric properties and component counts from your 3D model
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            size="large"
            startIcon={<Analytics />}
            onClick={handleAnalyze}
            disabled={!project.assetModelId || analyzing}
            sx={{ minWidth: 180 }}
          >
            {analyzing ? 'Analyzing...' : 'Analyze Model'}
          </Button>

          {analyzing && (
            <Alert severity="info" sx={{ mt: 3 }} icon={<TrendingUp />}>
              Analyzing model geometry. This may take a few moments...
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {analyzing && !geometry && <GridSkeleton items={6} />}

      {/* Results */}
      {geometry && (
        <>
          {/* Primary Metrics */}
          <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
            Key Metrics
          </Typography>
          <Grid container spacing={3} sx={{ mb: 5 }}>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Surface Area"
                value={formatNumber(geometry.surfaceAreaSqM, 2)}
                unit="sq. meters"
                icon={TrendingUp}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Volume"
                value={formatNumber(geometry.volumeCuM, 2)}
                unit="cubic meters"
                icon={TrendingUp}
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Height"
                value={formatNumber(geometry.boundingBox?.heightM, 2)}
                unit="meters"
                icon={TrendingUp}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Width"
                value={formatNumber(geometry.boundingBox?.widthM, 2)}
                unit="meters"
                icon={TrendingUp}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Depth"
                value={formatNumber(geometry.boundingBox?.depthM, 2)}
                unit="meters"
                icon={TrendingUp}
              />
            </Grid>
          </Grid>

          {/* Component Counts */}
          {geometry.components && (
            <>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Component Analysis
              </Typography>
              <Card sx={{ mb: 4, border: '1px solid', borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Grid container spacing={3}>
                    {Object.entries(geometry.components).map(([key, value], idx) => (
                      <Grid item xs={6} sm={4} md={3} key={key}>
                        <Box>
                          <Typography variant="caption" color="text.secondary" fontWeight={500} textTransform="uppercase">
                            {key.charAt(0).toUpperCase() + key.slice(1)}
                          </Typography>
                          <Typography variant="h5" fontWeight={700} color="text.primary">
                            {value || 0}
                          </Typography>
                        </Box>
                        {idx < Object.entries(geometry.components).length - 1 && (
                          <Divider sx={{ mt: 2, display: { sm: 'none' } }} />
                        )}
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </>
          )}

          {/* Charts */}
          <MetricChart data={geometry} />

          {/* Advanced Analysis */}
          <Box sx={{ mt: 5 }}>
            <AdvancedAnalysisPanel assetModelId={project.assetModelId} isLoading={analyzing} />
          </Box>

          {/* Actions */}
          <Box sx={{ mt: 5, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" size="large" onClick={() => window.location.reload()}>
              Refresh
            </Button>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              onClick={() => onNext('estimation')}
              disabled={!geometry}
            >
              Continue to Estimation
            </Button>
          </Box>
        </>
      )}

      {/* Empty State */}
      {!geometry && !analyzing && (
        <Alert severity="info">
          Click "Analyze Model" to extract geometry data from your uploaded model
        </Alert>
      )}
    </Box>
  )
}