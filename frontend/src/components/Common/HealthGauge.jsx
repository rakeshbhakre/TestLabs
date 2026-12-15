import { Box, CircularProgress, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'

export default function HealthGauge({ value, size = 120, showLabel = true }) {
  const theme = useTheme()
  const normalizedValue = Math.min(Math.max(value, 0), 100)
  
  let color
  if (normalizedValue >= 70) {
    color = theme.palette.success.main
  } else if (normalizedValue >= 40) {
    color = theme.palette.warning.main
  } else {
    color = theme.palette.error.main
  }

  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <CircularProgress
        variant="determinate"
        value={normalizedValue}
        size={size}
        thickness={4}
        sx={{
          color,
          '& .MuiCircularProgress-circle': {
            strokeLinecap: 'round',
          },
        }}
      />
      <Box
        sx={{
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {showLabel && (
          <Typography variant="h6" component="div" color="text.secondary">
            {Math.round(normalizedValue)}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

