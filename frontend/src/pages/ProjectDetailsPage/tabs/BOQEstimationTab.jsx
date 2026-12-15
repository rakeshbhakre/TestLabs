// ProjectDetailsPage/tabs/BOQEstimationTab.jsx
import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  alpha,
  Divider,
} from '@mui/material'
import { Calculate, ExpandMore, Schedule, People, ArrowForward, TrendingUp } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { createEstimate } from '../../../api/endpoints'
import useProjectStore from '../../../store/useProjectStore'
import TimelineChart from '../../../components/Charts/TimelineChart'
import { formatCurrency, formatNumber } from '../../../utils/formatters'

const CostCard = ({ label, value, currency, percentage }) => (
  <Box sx={{ mb: 2 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      {percentage && (
        <Typography variant="caption" color="text.secondary">
          {percentage}%
        </Typography>
      )}
    </Box>
    <Typography variant="h6" fontWeight={700}>
      {formatCurrency(value, currency)}
    </Typography>
  </Box>
)

export default function BOQEstimationTab({ project, onNext }) {
  const [generating, setGenerating] = useState(false)
  const { enqueueSnackbar } = useSnackbar()
  const updateProject = useProjectStore((state) => state.updateProject)
  const fetchProjects = useProjectStore((state) => state.fetchProjects)

  const handleGenerateEstimate = async () => {
    if (!project.geometry || !project.assetModelId) {
      enqueueSnackbar('Please analyze the model first', { variant: 'warning' })
      return
    }

    setGenerating(true)
    try {
      const response = await createEstimate(project._id, project.assetModelId)

      await updateProject(project._id, {
        estimate: response.data,
        status: 'estimated',
      })

      await fetchProjects()

      enqueueSnackbar('Estimate generated successfully', { variant: 'success' })
    } catch (error) {
      enqueueSnackbar(error.message || 'Failed to generate estimate', { variant: 'error' })
    } finally {
      setGenerating(false)
    }
  }

  const estimate = project.estimate
  const totalCost = estimate?.costing?.totalCost || 0
  const currency = estimate?.costing?.currency || 'USD'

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
                bgcolor: (theme) => alpha(theme.palette.success.main, 0.1),
              }}
            >
              <Calculate sx={{ fontSize: 28, color: 'success.main' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                BOQ & Cost Estimation
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Generate bill of quantities and cost estimates based on analyzed geometry
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            size="large"
            startIcon={<Calculate />}
            onClick={handleGenerateEstimate}
            disabled={!project.geometry || !project.assetModelId || generating}
            sx={{ minWidth: 180 }}
          >
            {generating ? 'Generating...' : 'Generate Estimate'}
          </Button>
        </CardContent>
      </Card>

      {estimate && (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Cost Breakdown Card */}
            <Grid item xs={12} lg={6}>
              <Card sx={{ height: '100%', border: '1px solid', borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        bgcolor: (theme) => alpha(theme.palette.success.main, 0.1),
                      }}
                    >
                      <TrendingUp sx={{ fontSize: 20, color: 'success.main' }} />
                    </Box>
                    <Typography variant="h6" fontWeight={700}>
                      Cost Breakdown
                    </Typography>
                  </Box>

                  <CostCard
                    label="Material Cost"
                    value={estimate.costing?.materialCost}
                    currency={currency}
                    percentage={totalCost ? ((estimate.costing?.materialCost / totalCost) * 100).toFixed(0) : 0}
                  />
                  <CostCard
                    label="Labor Cost"
                    value={estimate.costing?.laborCost}
                    currency={currency}
                    percentage={totalCost ? ((estimate.costing?.laborCost / totalCost) * 100).toFixed(0) : 0}
                  />
                  <CostCard
                    label="Equipment Cost"
                    value={estimate.costing?.equipmentCost}
                    currency={currency}
                    percentage={totalCost ? ((estimate.costing?.equipmentCost / totalCost) * 100).toFixed(0) : 0}
                  />
                  <CostCard
                    label="Overhead Cost"
                    value={estimate.costing?.overheadCost}
                    currency={currency}
                    percentage={totalCost ? ((estimate.costing?.overheadCost / totalCost) * 100).toFixed(0) : 0}
                  />

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" fontWeight={700}>
                      Total Cost
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="success.main">
                      {formatCurrency(totalCost, currency)}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Timeline Summary Card */}
            <Grid item xs={12} lg={6}>
              <Card sx={{ height: '100%', border: '1px solid', borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        bgcolor: (theme) => alpha(theme.palette.info.main, 0.1),
                      }}
                    >
                      <Schedule sx={{ fontSize: 20, color: 'info.main' }} />
                    </Box>
                    <Typography variant="h6" fontWeight={700}>
                      Project Timeline
                    </Typography>
                  </Box>

                  <Grid container spacing={3}>
                    <Grid item xs={6}>
                      <Box
                        sx={{
                          p: 3,
                          borderRadius: 2,
                          bgcolor: (theme) => alpha(theme.palette.info.main, 0.05),
                          textAlign: 'center',
                        }}
                      >
                        <Schedule sx={{ fontSize: 32, color: 'info.main', mb: 1 }} />
                        <Typography variant="h3" fontWeight={700} color="info.main">
                          {estimate.timeline?.durationDays || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" textTransform="uppercase" fontWeight={500}>
                          Days
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box
                        sx={{
                          p: 3,
                          borderRadius: 2,
                          bgcolor: (theme) => alpha(theme.palette.warning.main, 0.05),
                          textAlign: 'center',
                        }}
                      >
                        <People sx={{ fontSize: 32, color: 'warning.main', mb: 1 }} />
                        <Typography variant="h3" fontWeight={700} color="warning.main">
                          {estimate.timeline?.workersRecommended || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" textTransform="uppercase" fontWeight={500}>
                          Workers
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* BOQ Table */}
          <Card sx={{ mb: 4, border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" fontWeight={700}>
                  Bill of Quantities (BOQ)
                </Typography>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'background.default' }}>
                      <TableCell sx={{ fontWeight: 600 }}>Item</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Quantity
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Unit
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {[
                      { item: 'Cement Bags', qty: estimate.boq?.cementBags, unit: 'bags', decimals: 0 },
                      { item: 'Steel', qty: estimate.boq?.steelKg, unit: 'kg', decimals: 2 },
                      { item: 'Bricks', qty: estimate.boq?.bricks, unit: 'units', decimals: 0 },
                      { item: 'Paint', qty: estimate.boq?.paintLitres, unit: 'litres', decimals: 2 },
                      { item: 'Glass', qty: estimate.boq?.glassSqFt, unit: 'sq.ft', decimals: 2 },
                      { item: 'Wood', qty: estimate.boq?.woodSqFt, unit: 'sq.ft', decimals: 2 },
                    ].map((row, idx) => (
                      <TableRow key={idx} sx={{ '&:last-child td': { borderBottom: 0 } }}>
                        <TableCell>{row.item}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          {formatNumber(row.qty || 0, row.decimals)}
                        </TableCell>
                        <TableCell align="right" color="text.secondary">
                          {row.unit}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* Timeline Breakdown */}
          {estimate.timeline?.breakdown && estimate.timeline.breakdown.length > 0 && (
            <>
              <Card sx={{ mb: 4, border: '1px solid', borderColor: 'divider' }}>
                <CardContent sx={{ p: 0 }}>
                  <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" fontWeight={700}>
                      Timeline Breakdown
                    </Typography>
                  </Box>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'background.default' }}>
                          <TableCell sx={{ fontWeight: 600 }}>Task</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            Days
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            Workers
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {estimate.timeline.breakdown.map((item, index) => (
                          <TableRow key={index} sx={{ '&:last-child td': { borderBottom: 0 } }}>
                            <TableCell>{item.task || 'Unknown'}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>
                              {item.days || 0}
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>
                              {item.workers || 0}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>

              <TimelineChart breakdown={estimate.timeline.breakdown} />
            </>
          )}

          {/* Assumptions */}
          <Card sx={{ mb: 4, border: '1px solid', borderColor: 'divider' }}>
            <Accordion elevation={0} sx={{ bgcolor: 'transparent' }}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6" fontWeight={700}>
                  View Calculation Assumptions
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={3}>
                  {[
                    { label: 'Wall Thickness', value: estimate.assumptions?.wallThicknessM, unit: 'm', decimals: 3 },
                    { label: 'Steel per m³', value: estimate.assumptions?.steelKgPerCuM, unit: 'kg', decimals: 2 },
                    { label: 'Concrete Ratio', value: estimate.assumptions?.concreteRatio, unit: '', decimals: 2 },
                    {
                      label: 'Paint Coverage',
                      value: estimate.assumptions?.paintCoverageSqFtPerLitre,
                      unit: 'sq.ft/litre',
                      decimals: 2,
                    },
                  ].map((item, idx) => (
                    <Grid item xs={12} sm={6} md={3} key={idx}>
                      <Typography variant="caption" color="text.secondary" fontWeight={500} textTransform="uppercase">
                        {item.label}
                      </Typography>
                      <Typography variant="h6" fontWeight={700}>
                        {formatNumber(item.value || 0, item.decimals)} {item.unit}
                      </Typography>
                    </Grid>
                  ))}
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Card>

          {/* Actions */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" size="large" onClick={() => onNext('estimation')}>
              Review Again
            </Button>
            <Button variant="contained" size="large" endIcon={<ArrowForward />} onClick={() => onNext('maintenance')}>
              Continue to Maintenance
            </Button>
          </Box>
        </>
      )}

      {/* Empty State */}
      {!estimate && (
        <Alert severity="info">
          Click "Generate Estimate" to create BOQ and cost estimation based on the analyzed geometry
        </Alert>
      )}
    </Box>
  )
}