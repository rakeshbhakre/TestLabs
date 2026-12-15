import usePIMStore from '/src/store/pimStore';
import { Card, CardContent, Typography, Box, Grid, LinearProgress } from '@mui/material';
import StraightenIcon from '@mui/icons-material/Straighten';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import CategoryIcon from '@mui/icons-material/Category';

export function GeometryPanel() {
  const { model } = usePIMStore();

  if (!model) {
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

  const { geometry } = model;

  return (
    <Card>
      
    </Card>
  );
}