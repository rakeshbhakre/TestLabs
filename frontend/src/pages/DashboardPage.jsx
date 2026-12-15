// pages/DashboardPage.jsx
import { useState, useEffect } from 'react'
import {
  Container,
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  alpha,
} from '@mui/material'
import { Add, TrendingUp, Folder } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import AppBar from '../components/Layout/AppBar'
import CreateProjectDialog from '../components/Forms/CreateProjectDialog'
import StatusBadge from '../components/Common/StatusBadge'
import useProjectStore from '../store/useProjectStore'
import { formatDate } from '../utils/formatters'

export default function DashboardPage() {
  const navigate = useNavigate()
  const projects = useProjectStore((state) => state.projects)
  const loading = useProjectStore((state) => state.loading)
  const fetchProjects = useProjectStore((state) => state.fetchProjects)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const getProjectProgress = (project) => {
    let progress = 0
    if (project.assetModelId) progress += 25
    if (project.geometry) progress += 25
    if (project.estimate) progress += 25
    if (project.maintenance?.prediction) progress += 25
    return progress
  }

  const getProgressColor = (progress) => {
    if (progress >= 75) return 'success'
    if (progress >= 50) return 'info'
    if (progress >= 25) return 'warning'
    return 'error'
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar />
      <Container maxWidth="xl" sx={{ py: 6 }}>
        {/* Header Section */}
        <Box sx={{ mb: 6 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h4" fontWeight={700} color="text.primary" sx={{ mb: 1 }}>
                Projects
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Manage and track your construction projects
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<Add />}
              onClick={() => setDialogOpen(true)}
              sx={{
                px: 3,
                py: 1.5,
                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                },
              }}
            >
              New Project
            </Button>
          </Box>
        </Box>

        {/* Projects Grid */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
            <Box sx={{ textAlign: 'center' }}>
              <LinearProgress sx={{ width: 200, mb: 2 }} />
              <Typography variant="body2" color="text.secondary">
                Loading projects...
              </Typography>
            </Box>
          </Box>
        ) : projects.length === 0 ? (
          <Card
            sx={{
              textAlign: 'center',
              py: 12,
              px: 4,
              background: (theme) =>
                `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(
                  theme.palette.primary.main,
                  0.02
                )} 100%)`,
              border: '1px dashed',
              borderColor: 'divider',
            }}
          >
            <Folder sx={{ fontSize: 80, color: 'text.secondary', mb: 2, opacity: 0.3 }} />
            <Typography variant="h5" fontWeight={600} gutterBottom>
              No projects yet
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}>
              Create your first project to start analyzing models, generating estimates, and managing construction workflows
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<Add />}
              onClick={() => setDialogOpen(true)}
              sx={{
                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              }}
            >
              Create First Project
            </Button>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {projects.map((project) => {
              const progress = getProjectProgress(project)
              const progressColor = getProgressColor(progress)

              return (
                <Grid item xs={12} sm={6} lg={4} key={project._id}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      border: '1px solid',
                      borderColor: 'divider',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: (theme) =>
                          `0 12px 24px -4px ${alpha(theme.palette.primary.main, 0.15)}`,
                        borderColor: 'primary.main',
                      },
                    }}
                    onClick={() => navigate(`/dashboard/${project._id}`)}
                  >
                    {/* Progress Bar */}
                    <LinearProgress
                      variant="determinate"
                      value={progress}
                      color={progressColor}
                      sx={{ height: 3 }}
                    />

                    <CardContent sx={{ flexGrow: 1, p: 3 }}>
                      {/* Header */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="h6"
                            fontWeight={700}
                            color="text.primary"
                            sx={{
                              mb: 0.5,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {project.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            {project.regionCode} • {project.qualityTier}
                          </Typography>
                        </Box>
                        <StatusBadge status={project.status} />
                      </Box>

                      {/* Description */}
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mb: 3,
                          minHeight: 40,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {project.description || 'No description provided'}
                      </Typography>

                      {/* Progress Chips */}
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
                        {project.assetModelId && (
                          <Chip label="Model" size="small" color="primary" variant="outlined" />
                        )}
                        {project.geometry && (
                          <Chip label="Analyzed" size="small" color="info" variant="outlined" />
                        )}
                        {project.estimate && (
                          <Chip label="Estimated" size="small" color="success" variant="outlined" />
                        )}
                        {project.maintenance?.prediction && (
                          <Chip label="Maintenance" size="small" color="warning" variant="outlined" />
                        )}
                      </Box>

                      {/* Footer */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(project.createdAt)}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <TrendingUp sx={{ fontSize: 16, color: `${progressColor}.main` }} />
                          <Typography variant="caption" fontWeight={600} color={`${progressColor}.main`}>
                            {progress}%
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
          </Grid>
        )}
      </Container>

      <CreateProjectDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </Box>
  )
}