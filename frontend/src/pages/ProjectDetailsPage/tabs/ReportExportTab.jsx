import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material'
import { PictureAsPdf, Download } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { jsPDF } from 'jspdf'
import { formatCurrency, formatNumber, formatDate } from '../../../utils/formatters'

export default function ReportExportTab({ project }) {
  const { enqueueSnackbar } = useSnackbar()
  const [exporting, setExporting] = useState(false)

  const handleExportPDF = async () => {
    try {
      setExporting(true)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 15
      let yPosition = margin

      // Helper function to add text with line wrapping
      const addWrappedText = (text, x, y, maxWidth, options = {}) => {
        const { fontSize = 11, color = [0, 0, 0], fontStyle = 'normal' } = options
        pdf.setFontSize(fontSize)
        pdf.setTextColor(color[0], color[1], color[2])
        pdf.setFont('helvetica', fontStyle)
        const lines = pdf.splitTextToSize(text, maxWidth)
        pdf.text(lines, x, y)
        return y + lines.length * 7
      }

      // Header Section
      pdf.setFillColor(102, 126, 234) // Primary color
      pdf.rect(0, 0, pageWidth, 30, 'F')
      
      pdf.setFontSize(22)
      pdf.setTextColor(255, 255, 255)
      pdf.setFont('helvetica', 'bold')
      pdf.text('PROJECT REPORT', margin, 15)
      
      yPosition = 35

      // Project Title
      pdf.setFontSize(16)
      pdf.setTextColor(0, 0, 0)
      pdf.setFont('helvetica', 'bold')
      yPosition = addWrappedText(project.title, margin, yPosition, pageWidth - 2 * margin, {
        fontSize: 16,
        fontStyle: 'bold',
      })

      // Project Details
      yPosition += 5
      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
      pdf.setTextColor(100, 100, 100)
      pdf.text(`Generated: ${formatDate(new Date())}`, margin, yPosition)
      yPosition += 6
      pdf.text(`Region: ${project.regionCode || 'N/A'}`, margin, yPosition)
      yPosition += 6
      pdf.text(`Quality Tier: ${project.qualityTier || 'N/A'}`, margin, yPosition)
      yPosition += 10

      // Divider
      pdf.setDrawColor(220, 220, 220)
      pdf.line(margin, yPosition, pageWidth - margin, yPosition)
      yPosition += 8

      // Cost Estimation Section
      const estimate = project.estimate
      if (estimate) {
        pdf.setFontSize(14)
        pdf.setTextColor(0, 0, 0)
        pdf.setFont('helvetica', 'bold')
        yPosition = addWrappedText('COST ESTIMATION', margin, yPosition, pageWidth - 2 * margin, {
          fontSize: 14,
          fontStyle: 'bold',
        })
        yPosition += 5

        pdf.setFontSize(11)
        pdf.setFont('helvetica', 'normal')
        const costData = [
          ['Total Estimated Cost', formatCurrency(estimate.costing?.totalCost, estimate.costing?.currency || 'INR')],
          ['Project Duration', `${estimate.timeline?.durationDays || 0} days`],
          ['Recommended Workers', `${estimate.timeline?.workersRecommended || 0}`],
          ['Project Start', formatDate(estimate.timeline?.startDate)],
          ['Estimated Completion', formatDate(estimate.timeline?.endDate)],
        ]

        costData.forEach(([label, value]) => {
          pdf.setFont('helvetica', 'normal')
          pdf.setTextColor(80, 80, 80)
          pdf.text(label + ':', margin, yPosition)
          pdf.setFont('helvetica', 'bold')
          pdf.setTextColor(0, 0, 0)
          pdf.text(value, pageWidth - margin - 50, yPosition)
          yPosition += 7
        })

        // Materials Section
        yPosition += 5
        pdf.setFontSize(11)
        pdf.setFont('helvetica', 'bold')
        pdf.setTextColor(0, 0, 0)
        pdf.text('Key Materials & Quantities:', margin, yPosition)
        yPosition += 6

        const materials = [
          ['Cement', `${formatNumber(estimate.boq?.cementBags || 0, 0)} bags`],
          ['Steel', `${formatNumber(estimate.boq?.steelKg || 0, 2)} kg`],
          ['Bricks', `${formatNumber(estimate.boq?.bricks || 0, 0)} units`],
          ['Sand', `${formatNumber(estimate.boq?.sandCuM || 0, 2)} m³`],
          ['Labour', `${formatNumber(estimate.boq?.labourDays || 0, 0)} days`],
        ]

        pdf.setFontSize(10)
        materials.forEach(([material, quantity]) => {
          pdf.setFont('helvetica', 'normal')
          pdf.setTextColor(100, 100, 100)
          pdf.text(`${material}:`, margin + 5, yPosition)
          pdf.text(quantity, pageWidth - margin - 40, yPosition)
          yPosition += 5
        })

        // Cost Breakdown
        yPosition += 5
        pdf.setFontSize(11)
        pdf.setFont('helvetica', 'bold')
        pdf.setTextColor(0, 0, 0)
        pdf.text('Cost Breakdown:', margin, yPosition)
        yPosition += 6

        const breakdown = [
          ['Materials', formatCurrency(estimate.costing?.materialsCost || 0, estimate.costing?.currency || 'INR')],
          ['Labour', formatCurrency(estimate.costing?.labourCost || 0, estimate.costing?.currency || 'INR')],
          ['Equipment', formatCurrency(estimate.costing?.equipmentCost || 0, estimate.costing?.currency || 'INR')],
          ['Overhead', formatCurrency(estimate.costing?.overheadCost || 0, estimate.costing?.currency || 'INR')],
        ]

        pdf.setFontSize(10)
        breakdown.forEach(([category, cost]) => {
          pdf.setFont('helvetica', 'normal')
          pdf.setTextColor(100, 100, 100)
          pdf.text(`${category}:`, margin + 5, yPosition)
          pdf.setFont('helvetica', 'bold')
          pdf.text(cost, pageWidth - margin - 40, yPosition)
          yPosition += 5
        })

        yPosition += 5
      }

      // Check if we need a new page
      if (yPosition > pageHeight - 40) {
        pdf.addPage()
        yPosition = margin
      }

      // Divider
      pdf.setDrawColor(220, 220, 220)
      pdf.line(margin, yPosition, pageWidth - margin, yPosition)
      yPosition += 8

      // Maintenance Section
      const maintenance = project.maintenance
      const prediction = maintenance?.prediction
      if (prediction) {
        pdf.setFontSize(14)
        pdf.setTextColor(0, 0, 0)
        pdf.setFont('helvetica', 'bold')
        yPosition = addWrappedText('MAINTENANCE & HEALTH STATUS', margin, yPosition, pageWidth - 2 * margin, {
          fontSize: 14,
          fontStyle: 'bold',
        })
        yPosition += 5

        pdf.setFontSize(11)
        pdf.setFont('helvetica', 'normal')
        const healthData = [
          ['Health Score', `${prediction.healthScore || 100}/100`],
          ['Failure Risk', `${((prediction.failureRisk || 0) * 100).toFixed(1)}%`],
          ['Remaining Useful Life', `${prediction.remainingUsefulLifeDays || 0} days`],
          ['Sensor Readings', `${maintenance?.readings?.length || 0}`],
          ['Active Alerts', `${maintenance?.alerts?.length || 0}`],
        ]

        healthData.forEach(([label, value]) => {
          pdf.setFont('helvetica', 'normal')
          pdf.setTextColor(80, 80, 80)
          pdf.text(label + ':', margin, yPosition)
          pdf.setFont('helvetica', 'bold')
          pdf.setTextColor(0, 0, 0)
          pdf.text(value, pageWidth - margin - 50, yPosition)
          yPosition += 7
        })

        // Recommendations
        if (maintenance?.recommendations && maintenance.recommendations.length > 0) {
          yPosition += 5
          pdf.setFontSize(11)
          pdf.setFont('helvetica', 'bold')
          pdf.setTextColor(0, 0, 0)
          pdf.text('Maintenance Recommendations:', margin, yPosition)
          yPosition += 6

          pdf.setFontSize(10)
          maintenance.recommendations.slice(0, 5).forEach((rec, idx) => {
            const text = `${idx + 1}. ${rec}`
            const lines = pdf.splitTextToSize(text, pageWidth - 2 * margin - 10)
            lines.forEach((line) => {
              pdf.setFont('helvetica', 'normal')
              pdf.setTextColor(100, 100, 100)
              pdf.text(line, margin + 5, yPosition)
              yPosition += 5
            })
          })
        }

        yPosition += 5
      }

      // Check if we need a new page
      if (yPosition > pageHeight - 40) {
        pdf.addPage()
        yPosition = margin
      }

      // Divider
      pdf.setDrawColor(220, 220, 220)
      pdf.line(margin, yPosition, pageWidth - margin, yPosition)
      yPosition += 8

      // Geometry Section
      const geometry = project.geometry
      if (geometry) {
        pdf.setFontSize(14)
        pdf.setTextColor(0, 0, 0)
        pdf.setFont('helvetica', 'bold')
        yPosition = addWrappedText('GEOMETRY ANALYSIS', margin, yPosition, pageWidth - 2 * margin, {
          fontSize: 14,
          fontStyle: 'bold',
        })
        yPosition += 5

        pdf.setFontSize(11)
        pdf.setFont('helvetica', 'normal')
        const geoData = [
          ['Surface Area', `${formatNumber(geometry.surfaceAreaSqM || 0, 2)} m²`],
          ['Volume', `${formatNumber(geometry.volumeCuM || 0, 2)} m³`],
          ['Component Count', `${geometry.componentCount || 0}`],
        ]

        geoData.forEach(([label, value]) => {
          pdf.setFont('helvetica', 'normal')
          pdf.setTextColor(80, 80, 80)
          pdf.text(label + ':', margin, yPosition)
          pdf.setFont('helvetica', 'bold')
          pdf.setTextColor(0, 0, 0)
          pdf.text(value, pageWidth - margin - 50, yPosition)
          yPosition += 7
        })

        yPosition += 5
      }

      // Footer
      pdf.setFontSize(9)
      pdf.setTextColor(150, 150, 150)
      pdf.setFont('helvetica', 'italic')
      pdf.text('This is an auto-generated report from TestLabs Project Management System', margin, pageHeight - 10)

      // Save PDF
      pdf.save(`${project.title.replace(/\s+/g, '_')}_Report_${new Date().toISOString().split('T')[0]}.pdf`)
      enqueueSnackbar('PDF report downloaded successfully!', { variant: 'success' })
    } catch (error) {
      console.error('PDF export error:', error)
      enqueueSnackbar('Failed to export PDF', { variant: 'error' })
    } finally {
      setExporting(false)
    }
  }

  const estimate = project.estimate
  const maintenance = project.maintenance
  const prediction = maintenance?.prediction

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" fontWeight={600}>
              Report Export
            </Typography>
            <Button
              variant="contained"
              startIcon={exporting ? <CircularProgress size={20} /> : <PictureAsPdf />}
              onClick={handleExportPDF}
              disabled={exporting}
            >
              {exporting ? 'Generating...' : 'Export PDF'}
            </Button>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Generate and download comprehensive project reports with estimates and maintenance data.
          </Typography>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Estimate Summary
              </Typography>
              {estimate ? (
                <>
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Total Cost:</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {formatCurrency(estimate.costing?.totalCost, estimate.costing?.currency)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Duration:</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {estimate.timeline?.durationDays || 0} days
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Workers:</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {estimate.timeline?.workersRecommended || 0}
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Key Materials
                    </Typography>
                    <Typography variant="body2">
                      Cement: {formatNumber(estimate.boq?.cementBags || 0, 0)} bags
                    </Typography>
                    <Typography variant="body2">
                      Steel: {formatNumber(estimate.boq?.steelKg || 0, 2)} kg
                    </Typography>
                    <Typography variant="body2">
                      Bricks: {formatNumber(estimate.boq?.bricks || 0, 0)} units
                    </Typography>
                  </Box>
                </>
              ) : (
                <Alert severity="info" sx={{ mt: 2 }}>
                  No estimate data available. Generate an estimate first.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Maintenance Summary
              </Typography>
              {prediction ? (
                <>
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Health Score:</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {prediction.healthScore || 100}/100
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Failure Risk:</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {((prediction.failureRisk || 0) * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Remaining Life:</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {prediction.remainingUsefulLifeDays || 0} days
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Sensor Readings: {maintenance?.readings?.length || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active Alerts: {maintenance?.alerts?.length || 0}
                    </Typography>
                  </Box>
                </>
              ) : (
                <Alert severity="info" sx={{ mt: 2 }}>
                  No maintenance data available. Send sensor readings and generate predictions.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Report Preview
          </Typography>
          <Box
            sx={{
              p: 3,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              backgroundColor: 'background.paper',
              minHeight: 400,
            }}
          >
            <Typography variant="h5" gutterBottom>
              {project.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Project Report - {formatDate(new Date())}
            </Typography>
            <Divider sx={{ my: 2 }} />

            {estimate && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Cost Estimation
                </Typography>
                <Typography variant="body2">
                  Total Estimated Cost: {formatCurrency(estimate.costing?.totalCost, estimate.costing?.currency)}
                </Typography>
                <Typography variant="body2">
                  Project Duration: {estimate.timeline?.durationDays || 0} days
                </Typography>
                <Typography variant="body2">
                  Recommended Workers: {estimate.timeline?.workersRecommended || 0}
                </Typography>
              </Box>
            )}

            {prediction && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Maintenance Status
                </Typography>
                <Typography variant="body2">
                  Health Score: {prediction.healthScore || 100}/100
                </Typography>
                <Typography variant="body2">
                  Failure Risk: {((prediction.failureRisk || 0) * 100).toFixed(1)}%
                </Typography>
                <Typography variant="body2">
                  Remaining Useful Life: {prediction.remainingUsefulLifeDays || 0} days
                </Typography>
              </Box>
            )}

            {!estimate && !prediction && (
              <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 8 }}>
                Complete the workflow to generate a comprehensive report
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={handleExportPDF}
          disabled={!estimate}
        >
          Download PDF Report
        </Button>
        <Button
          variant="contained"
          onClick={() => window.location.href = '/dashboard'}
        >
          Back to Dashboard
        </Button>
      </Box>
    </Box>
  )
}

