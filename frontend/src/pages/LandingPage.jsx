import { Container, Box, Typography, Button, Grid, Card, CardContent, useTheme } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import {
  Calculate,
  Timeline,
  Build,
  Nature,
  ArrowForward,
} from '@mui/icons-material'
import AppBar from '../components/Layout/AppBar'

const features = [
  {
    title: 'Cost Estimation',
    description: 'Automated BOQ generation and accurate cost estimation based on 3D model geometry.',
    icon: Calculate,
  },
  {
    title: 'Timeline Forecast',
    description: 'Intelligent timeline prediction with resource allocation recommendations.',
    icon: Timeline,
  },
  {
    title: 'Digital Twin Maintenance',
    description: 'Real-time sensor monitoring and predictive maintenance using AI.',
    icon: Build,
  },
  {
    title: 'Sustainability Ready',
    description: 'Track and optimize environmental impact with built-in sustainability metrics.',
    icon: Nature,
  },
]

export default function LandingPage() {
  const theme = useTheme()
  const navigate = useNavigate()

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar />
      <Box
        sx={{
          flex: 1,
          background: theme.palette.mode === 'light'
            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          color: 'white',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          py: 8,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography
              variant="h1"
              component="h1"
              sx={{
                fontWeight: 700,
                mb: 3,
                fontSize: { xs: '2.5rem', md: '4rem' },
              }}
            >
              TestLabs
            </Typography>
            <Typography
              variant="h4"
              component="h2"
              sx={{
                mb: 4,
                fontWeight: 400,
                fontSize: { xs: '1.25rem', md: '1.75rem' },
                opacity: 0.95,
              }}
            >
              Upload 3D Model → Auto BOQ → Cost & Timeline → Predictive Maintenance
            </Typography>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              onClick={() => navigate('/dashboard')}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                backgroundColor: 'white',
                color: theme.palette.primary.main,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                },
              }}
            >
              Open Dashboard
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h3"
          component="h2"
          sx={{ textAlign: 'center', mb: 6, fontWeight: 600 }}
        >
          Powerful Features
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 6,
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                    <Icon
                      sx={{
                        fontSize: 48,
                        color: theme.palette.primary.main,
                        mb: 2,
                      }}
                    />
                    <Typography variant="h6" component="h3" gutterBottom fontWeight={600}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      </Container>
    </Box>
  )
}

