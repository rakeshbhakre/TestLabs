import usePIMStore from '/src/store/pimStore';
import { Button, CircularProgress } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { jsPDF } from 'jspdf';
import { useState } from 'react';
import { useSnackbar } from 'notistack';

export function ReportGenerator() {
  const { model, sensors, health, alerts, costs, maintenance } = usePIMStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const generateReport = async () => {
    if (!model) {
      enqueueSnackbar('Please upload a model first', { variant: 'warning' });
      return;
    }

    setIsGenerating(true);

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      let y = 20;

      // Helper functions
      const addTitle = (text, size = 16) => {
        doc.setFontSize(size);
        doc.setTextColor(26, 60, 114); // Primary blue
        doc.setFont('helvetica', 'bold');
        doc.text(text, margin, y);
        y += size * 0.5 + 4;
      };

      const addSubtitle = (text) => {
        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.setFont('helvetica', 'normal');
        doc.text(text, margin, y);
        y += 8;
      };

      const addText = (label, value) => {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(60, 60, 60);
        doc.text(label + ':', margin, y);
        doc.setFont('helvetica', 'normal');
        doc.text(value, margin + 50, y);
        y += 6;
      };

      const addSectionDivider = () => {
        y += 4;
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, y, pageWidth - margin, y);
        y += 8;
      };

      // Header
      doc.setFillColor(26, 60, 114);
      doc.rect(0, 0, pageWidth, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('PREDICTIVE INFRASTRUCTURE', margin, 20);
      doc.setFontSize(18);
      doc.text('MAINTENANCE REPORT', margin, 32);

      y = 55;

      // Project Overview
      addTitle('Project Overview');
      addText('Project Name', model.name || 'Infrastructure Assessment');
      addText('Report Generated', formatDate(new Date()));
      addText('Quality Tier', 'Enterprise');
      addText('Analysis Engine', 'PIM AI v2.0');
      addSectionDivider();

      // Geometry Analysis
      addTitle('Geometry Analysis');
      const geo = model.geometry;
      addText('Total Surface Area', `${geo.totalSurfaceArea.toLocaleString()} m²`);
      addText('Total Volume', `${geo.totalVolume.toLocaleString()} m³`);
      addText('Component Count', `${geo.componentCount} meshes`);
      addText('Complexity Score', `${geo.structuralComplexityScore}/100`);
      addText('Bounding Box', `${geo.boundingBox.width.toFixed(1)} × ${geo.boundingBox.height.toFixed(1)} × ${geo.boundingBox.depth.toFixed(1)} m`);
      addSectionDivider();

      // Sensor Conditions
      addTitle('Environmental & Sensor Conditions');
      addText('Temperature', `${sensors.temperature}°C`);
      addText('Humidity', `${sensors.humidity}%`);
      addText('Vibration Level', `${sensors.vibration}%`);
      addText('Load Stress', `${sensors.loadStress}%`);
      addText('Crack Severity', `${sensors.crackSeverity}%`);
      addText('Corrosion Level', `${sensors.corrosionLevel}%`);
      addText('Moisture Penetration', `${sensors.moisturePenetration}%`);
      addSectionDivider();

      // AI Health Analysis
      addTitle('AI Predictive Analysis');

      // Health Score with color coding
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Health Score:', margin, y);

      const healthColor = health.healthScore >= 70 ? [34, 197, 94] :
                         health.healthScore >= 40 ? [245, 158, 11] : [239, 68, 68];
      doc.setTextColor(healthColor[0], healthColor[1], healthColor[2]);
      doc.setFontSize(14);
      doc.text(`${health.healthScore}/100`, margin + 50, y);
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(10);
      y += 8;

      addText('Risk Category', health.riskCategory);
      addText('Failure Risk', `${health.failureRisk}%`);
      addText('Remaining Useful Life', `${health.remainingUsefulLife} months`);
      addText('AI Confidence', `${health.confidenceLevel}%`);

      // New Page for Alerts and Costs
      doc.addPage();
      y = 20;

      // Alerts Summary
      addTitle('Active Alerts Summary');
      if (alerts.length === 0) {
        addSubtitle('No critical alerts detected - all systems normal');
      } else {
        alerts.forEach((alert, index) => {
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          const severityColors = {
            critical: [239, 68, 68],
            high: [245, 158, 11],
            medium: [59, 130, 246],
            low: [34, 197, 94],
          };
          const color = severityColors[alert.severity] || [100, 100, 100];
          doc.setTextColor(color[0], color[1], color[2]);
          doc.text(`[${alert.severity.toUpperCase()}]`, margin, y);
          doc.setTextColor(60, 60, 60);
          doc.setFont('helvetica', 'normal');
          doc.text(alert.title, margin + 25, y);
          y += 5;
          doc.setFontSize(9);
          doc.setTextColor(100, 100, 100);
          doc.text(`Action: ${alert.recommendedAction}`, margin + 5, y);
          y += 8;
        });
      }
      addSectionDivider();

      // Cost Estimation
      addTitle('Cost Estimation');
      addSubtitle('Material Requirements');
      addText('Cement', `${costs.materials.cement.quantity} tons - ${formatCurrency(costs.materials.cement.cost)}`);
      addText('Steel', `${costs.materials.steel.quantity} tons - ${formatCurrency(costs.materials.steel.cost)}`);
      addText('Concrete', `${costs.materials.concrete.quantity} m³ - ${formatCurrency(costs.materials.concrete.cost)}`);
      y += 4;
      addSubtitle('Additional Costs');
      addText('Labor', formatCurrency(costs.labor));
      addText('Equipment', formatCurrency(costs.equipment));
      addText('Overhead', formatCurrency(costs.overhead));
      addText('Contingency', formatCurrency(costs.contingency));
      y += 4;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(26, 60, 114);
      doc.text('Total Estimated Cost:', margin, y);
      doc.text(formatCurrency(costs.totalCost), margin + 60, y);
      y += 10;
      addSectionDivider();

      // Maintenance Recommendations
      addTitle('Maintenance Recommendations');
      addText('Estimated Duration', `${maintenance.estimatedDuration} days`);
      addText('Required Workforce', `${maintenance.workforceSize} workers`);
      addText('Labor Cost', formatCurrency(maintenance.totalCost));
      y += 4;

      if (maintenance.priorityTasks.length > 0) {
        addSubtitle('Priority Tasks');
        maintenance.priorityTasks.forEach((task, index) => {
          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(60, 60, 60);
          doc.text(`${index + 1}. ${task.name} (${task.priority}) - ${task.estimatedHours}h`, margin + 5, y);
          y += 6;
        });
      }

      // Footer
      y = doc.internal.pageSize.getHeight() - 20;
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('Generated by PIM - Predictive Infrastructure Maintenance Platform', margin, y);
      doc.text(`Report ID: PIM-${Date.now()}`, pageWidth - margin - 40, y);

      // Save
      const fileName = `PIM-Report-${model.name?.replace(/\s+/g, '-') || 'infrastructure'}-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);

      enqueueSnackbar('Report generated successfully!', { variant: 'success' });
    } catch (error) {
      console.error('Report generation error:', error);
      enqueueSnackbar('Failed to generate report', { variant: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button
      onClick={generateReport}
      disabled={!model || isGenerating}
      variant="contained"
      color="primary"
      size="large"
      fullWidth
      startIcon={isGenerating ? <CircularProgress size={20} /> : <PictureAsPdfIcon />}
    >
      {isGenerating ? 'Generating Report...' : 'Generate Predictive Report'}
    </Button>
  );
}