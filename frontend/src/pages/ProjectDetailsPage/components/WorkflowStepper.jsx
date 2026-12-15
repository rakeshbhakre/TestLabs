// ProjectDetailsPage/components/WorkflowStepper.jsx
import { Stepper, Step, StepLabel, Box, Card, CardContent, Typography, LinearProgress, alpha } from '@mui/material'
import { CloudUpload, Analytics, Calculate, Build, CheckCircle } from '@mui/icons-material'

const steps = [
  { label: 'Upload', icon: CloudUpload, description: 'Upload 3D model' },
  { label: 'Analysis', icon: Analytics, description: 'Extract geometry' },
  { label: 'Estimation', icon: Calculate, description: 'Generate BOQ' },
  { label: 'Maintenance', icon: Build, description: 'AI predictions' },
]

export default function WorkflowStepper({ project }) {
  const getActiveStep = () => {
    if (!project) return 0
    if (project.status === 'maintenance_active' || project.maintenance?.prediction) return 3
    if (project.status === 'estimated' || project.estimate) return 2
    if (project.status === 'analyzing' || project.geometry) return 1
    if (project.assetModelId) return 1
    return 0
  }

  const isStepCompleted = (stepIndex) => {
    switch (stepIndex) {
      case 0:
        return !!project?.assetModelId
      case 1:
        return !!project?.geometry
      case 2:
        return !!project?.estimate
      case 3:
        return !!project?.maintenance?.prediction
      default:
        return false
    }
  }

  const activeStep = getActiveStep()
  const progress = ((activeStep + 1) / steps.length) * 100

  return (
    <Box sx={{ mb: 5 }}>
      {/* Project Header */}
      <Card
        sx={{
          mb: 4,
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          border: 'none',
        }}
      >
        <CardContent sx={{ py: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                {project?.title || 'Project'}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {project?.regionCode || 'N/A'} • {project?.qualityTier || 'N/A'}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="h3" fontWeight={700}>
                {Math.round(progress)}%
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                Complete
              </Typography>
            </Box>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: (theme) => alpha(theme.palette.common.white, 0.2),
              '& .MuiLinearProgress-bar': {
                borderRadius: 3,
                bgcolor: 'common.white',
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Workflow Steps */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 3,
          p: 4,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((step, index) => {
            const Icon = step.icon
            const completed = isStepCompleted(index)
            const active = index === activeStep
            const upcoming = index > activeStep

            return (
              <Step key={step.label} completed={completed}>
                <StepLabel
                  StepIconComponent={() => (
                    <Box
                      sx={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        bgcolor: completed
                          ? 'success.main'
                          : active
                          ? 'primary.main'
                          : upcoming
                          ? 'background.default'
                          : 'action.disabledBackground',
                        color: completed || active ? 'white' : 'text.disabled',
                        border: '2px solid',
                        borderColor: completed
                          ? 'success.main'
                          : active
                          ? 'primary.main'
                          : 'divider',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {completed ? (
                        <CheckCircle sx={{ fontSize: 32 }} />
                      ) : (
                        <Icon sx={{ fontSize: 28 }} />
                      )}
                    </Box>
                  )}
                >
                  <Box sx={{ mt: 2 }}>
                    <Typography
                      variant="body1"
                      fontWeight={active ? 700 : completed ? 600 : 500}
                      color={completed || active ? 'text.primary' : 'text.secondary'}
                    >
                      {step.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                      {step.description}
                    </Typography>
                  </Box>
                </StepLabel>
              </Step>
            )
          })}
        </Stepper>
      </Box>
    </Box>
  )
}