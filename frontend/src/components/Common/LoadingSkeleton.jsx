import { Box, Skeleton, Card, CardContent, Grid } from '@mui/material'

export function MetricCardSkeleton() {
  return (
    <Card>
      <CardContent>
        <Skeleton variant="text" width="60%" height={24} />
        <Skeleton variant="text" width="40%" height={32} sx={{ mt: 1 }} />
      </CardContent>
    </Card>
  )
}

export function TableSkeleton({ rows = 5, columns = 3 }) {
  return (
    <Box>
      <Skeleton variant="rectangular" height={48} sx={{ mb: 1, borderRadius: 1 }} />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton
          key={i}
          variant="rectangular"
          height={52}
          sx={{ mb: 1, borderRadius: 1 }}
        />
      ))}
    </Box>
  )
}

export function ChartSkeleton() {
  return (
    <Card>
      <CardContent>
        <Skeleton variant="text" width="40%" height={24} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 1 }} />
      </CardContent>
    </Card>
  )
}

export function GridSkeleton({ items = 4 }) {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: items }).map((_, i) => (
        <Grid item xs={12} sm={6} md={3} key={i}>
          <MetricCardSkeleton />
        </Grid>
      ))}
    </Grid>
  )
}

export default function LoadingSkeleton({ variant = 'text', ...props }) {
  return <Skeleton variant={variant} {...props} />
}

