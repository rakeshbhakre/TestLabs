import usePIMStore from '/src/store/pimStore';
import { Card, CardContent, Typography, Box, Grid, LinearProgress, Chip } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WarningIcon from '@mui/icons-material/Warning';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PsychologyIcon from '@mui/icons-material/Psychology';

export function HealthDashboard() {
  const { health } = usePIMStore();

  const getHealthColor = (score) => {
    if (score >= 70) return 'success';
    if (score >= 40) return 'warning';
    return 'error';
  };

  const getRiskColor = (category) => {
    switch (category) {
      case 'Safe': return 'success';
      case 'Warning': return 'warning';
      case 'Critical': return 'error';
      default: return 'default';
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" mb={3}>AI Health Analysis</Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <FavoriteIcon color="primary" />
              <Typography variant="body2" fontWeight="medium">Health Score</Typography>
            </Box>
            <Typography variant="h4" color={`${getHealthColor(health.healthScore)}.main`} mb={1}>
              {health.healthScore}/100
            </Typography>
            <LinearProgress
              variant="determinate"
              value={health.healthScore}
              color={getHealthColor(health.healthScore)}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <WarningIcon color="primary" />
              <Typography variant="body2" fontWeight="medium">Failure Risk</Typography>
            </Box>
            <Typography variant="h4" color="error.main" mb={1}>
              {health.failureRisk}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={health.failureRisk}
              color="error"
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <ScheduleIcon color="primary" />
              <Typography variant="body2" fontWeight="medium">Useful Life</Typography>
            </Box>
            <Typography variant="h4" color="info.main">
              {health.remainingUsefulLife} months
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <PsychologyIcon color="primary" />
              <Typography variant="body2" fontWeight="medium">AI Confidence</Typography>
            </Box>
            <Typography variant="h4" color="secondary.main" mb={1}>
              {health.confidenceLevel}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={health.confidenceLevel}
              color="secondary"
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Grid>
        </Grid>

        <Box mt={3} display="flex" alignItems="center" gap={2}>
          <Typography variant="body2" fontWeight="medium">Risk Category:</Typography>
          <Chip
            label={health.riskCategory}
            color={getRiskColor(health.riskCategory)}
            variant="filled"
          />
        </Box>
      </CardContent>
    </Card>
  );
}