import usePIMStore from '/src/store/pimStore';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  LinearProgress,
  Divider,
  Chip,
} from '@mui/material';
import StraightenIcon from '@mui/icons-material/Straighten';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import CategoryIcon from '@mui/icons-material/Category';
import { formatNumber } from '../../utils/formatters';

function MetricTile({ icon, label, value, unit, color = 'primary' }) {
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        bgcolor: 'background.default',
        border: '1px solid',
        borderColor: 'divider',
        height: '100%',
      }}
    >
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Box sx={{ p: 1, borderRadius: 1, bgcolor: `${color}.light`, display: 'flex' }}>
          {icon}
        </Box>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </Box>
      <Typography variant="h6" fontWeight={700}>
        {value}
        {unit && (
          <Typography component="span" variant="body2" color="text.secondary" ml={0.5}>
            {unit}
          </Typography>
        )}
      </Typography>
    </Box>
  );
}

function MaterialBar({ label, percentage, color }) {
  return (
    <Box mb={1.5}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
        <Typography variant="body2">{label}</Typography>
        <Typography variant="body2" fontWeight={600}>
          {percentage}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={percentage}
        color={color}
        sx={{ height: 8, borderRadius: 4 }}
      />
    </Box>
  );
}

const COMPLEXITY_LABEL = (score) => {
  if (score >= 75) return { label: 'Very Complex', color: 'error' };
  if (score >= 50) return { label: 'Complex', color: 'warning' };
  if (score >= 25) return { label: 'Moderate', color: 'info' };
  return { label: 'Simple', color: 'success' };
};

export function GeometryPanel() {
  const { model } = usePIMStore();

  if (!model || !model.geometry) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" mb={2}>Geometry Analysis</Typography>
          <Box textAlign="center" py={4}>
            <Typography variant="body2" color="text.secondary">
              Upload a model to view geometry analysis
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  const {
    totalSurfaceArea = 0,
    totalVolume = 0,
    componentCount = 0,
    materialDistribution = {},
    structuralComplexityScore = 0,
    boundingBox = {},
  } = model.geometry;

  const complexity = COMPLEXITY_LABEL(structuralComplexityScore);

  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <ArchitectureIcon color="primary" />
            <Typography variant="h6">Geometry Analysis</Typography>
          </Box>
          <Chip label={`${componentCount} components`} size="small" variant="outlined" />
        </Box>

        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <MetricTile
              icon={<StraightenIcon color="primary" />}
              label="Surface Area"
              value={formatNumber(totalSurfaceArea)}
              unit="m²"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricTile
              icon={<ViewInArIcon color="secondary" />}
              label="Total Volume"
              value={formatNumber(totalVolume)}
              unit="m³"
              color="secondary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricTile
              icon={<CategoryIcon color="info" />}
              label="Components"
              value={formatNumber(componentCount, 0)}
              unit="meshes"
              color="info"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricTile
              icon={<ArchitectureIcon color="warning" />}
              label="Bounding Box"
              value={`${formatNumber(boundingBox.width, 1)} × ${formatNumber(boundingBox.height, 1)} × ${formatNumber(boundingBox.depth, 1)}`}
              unit="m"
              color="warning"
            />
          </Grid>
        </Grid>

        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" mb={2} color="text.secondary">
              Material Distribution
            </Typography>
            <MaterialBar label="Concrete / Masonry" percentage={materialDistribution.concrete || 0} color="primary" />
            <MaterialBar label="Steel / Metal" percentage={materialDistribution.steel || 0} color="secondary" />
            <MaterialBar label="Glass" percentage={materialDistribution.glass || 0} color="info" />
            <MaterialBar label="Other" percentage={materialDistribution.other || 0} color="success" />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" mb={2} color="text.secondary">
              Structural Complexity
            </Typography>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Typography variant="h4" fontWeight={700}>
                {structuralComplexityScore}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                / 100
              </Typography>
              <Chip label={complexity.label} color={complexity.color} size="small" sx={{ ml: 'auto' }} />
            </Box>
            <LinearProgress
              variant="determinate"
              value={structuralComplexityScore}
              color={complexity.color}
              sx={{ height: 10, borderRadius: 5, mb: 2 }}
            />
            <Typography variant="body2" color="text.secondary">
              Complexity is derived from mesh count, total surface area and volume. Higher values
              indicate more intricate geometry and typically require more detailed structural review.
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
