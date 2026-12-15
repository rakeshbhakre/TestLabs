import { Card, CardContent, Typography, Box, Chip, Grid } from '@mui/material'
import { formatNumber } from '../../utils/formatters'

export default function AnalysisCard({ title, icon: Icon, data, color = 'primary' }) {
  if (!data) return null

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Icon sx={{ mr: 1, color: `${color}.main`, fontSize: 28 }} />
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {Object.entries(data).map(([key, value]) => {
            if (!value || typeof value === 'object') return null
            return (
              <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </Typography>
                <Chip label={String(value)} size="small" variant="outlined" />
              </Box>
            )
          })}
        </Box>
      </CardContent>
    </Card>
  )
}
