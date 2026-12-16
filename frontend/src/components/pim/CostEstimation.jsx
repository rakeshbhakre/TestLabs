import usePIMStore from '/src/store/pimStore';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Divider,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import InventoryIcon from '@mui/icons-material/Inventory';
import EngineeringIcon from '@mui/icons-material/Engineering';
import BuildIcon from '@mui/icons-material/Build';
import BusinessIcon from '@mui/icons-material/Business';
import SecurityIcon from '@mui/icons-material/Security';
import { formatCurrency, formatNumber } from '../../utils/formatters';

function BreakdownTile({ icon, label, value, color = 'primary' }) {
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
      </Typography>
    </Box>
  );
}

export function CostEstimation() {
  const { costs, model } = usePIMStore();

  const currency = 'INR';
  const materialRows = [
    { key: 'cement', name: 'Cement', ...costs.materials.cement },
    { key: 'steel', name: 'Steel', ...costs.materials.steel },
    { key: 'concrete', name: 'Concrete', ...costs.materials.concrete },
    { key: 'other', name: 'Other / Fixtures', ...costs.materials.other },
  ];

  const materialTotal = materialRows.reduce((sum, row) => sum + (row.cost || 0), 0);
  const total = costs.totalCost || 0;
  const share = (value) => (total > 0 ? Math.round((value / total) * 100) : 0);

  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <InventoryIcon color="primary" />
            <Typography variant="h6">Cost Estimation</Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Risk-adjusted maintenance estimate
          </Typography>
        </Box>

        {/* Total cost hero */}
        <Box
          sx={{
            p: 2.5,
            mb: 3,
            borderRadius: 2,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box display="flex" alignItems="center" gap={1.5}>
            <AttachMoneyIcon sx={{ fontSize: 36 }} />
            <Box>
              <Typography variant="body2" sx={{ opacity: 0.85 }}>
                Total Estimated Cost
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {formatCurrency(total, currency)}
              </Typography>
            </Box>
          </Box>
          {!model?.geometry && (
            <Typography variant="caption" sx={{ opacity: 0.85, maxWidth: 160, textAlign: 'right' }}>
              Analyze a model to compute live figures
            </Typography>
          )}
        </Box>

        {/* Materials table */}
        <Typography variant="subtitle2" mb={1.5} color="text.secondary">
          Material Breakdown
        </Typography>
        <TableContainer sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Material</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell align="right">Unit</TableCell>
                <TableCell align="right">Cost ({currency})</TableCell>
                <TableCell align="right">Share</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {materialRows.map((row) => (
                <TableRow key={row.key}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell align="right">{formatNumber(row.quantity, 0)}</TableCell>
                  <TableCell align="right">{row.unit}</TableCell>
                  <TableCell align="right">{formatCurrency(row.cost, currency)}</TableCell>
                  <TableCell align="right">{share(row.cost)}%</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Materials subtotal</TableCell>
                <TableCell align="right" />
                <TableCell align="right" />
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  {formatCurrency(materialTotal, currency)}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  {share(materialTotal)}%
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        <Divider sx={{ mb: 2 }} />

        {/* Soft costs */}
        <Typography variant="subtitle2" mb={1.5} color="text.secondary">
          Additional Cost Components
        </Typography>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6} md={3}>
            <BreakdownTile
              icon={<EngineeringIcon color="info" />}
              label="Labor"
              value={formatCurrency(costs.labor, currency)}
              color="info"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <BreakdownTile
              icon={<BuildIcon color="warning" />}
              label="Equipment"
              value={formatCurrency(costs.equipment, currency)}
              color="warning"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <BreakdownTile
              icon={<BusinessIcon color="secondary" />}
              label="Overhead"
              value={formatCurrency(costs.overhead, currency)}
              color="secondary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <BreakdownTile
              icon={<SecurityIcon color="success" />}
              label="Contingency"
              value={formatCurrency(costs.contingency, currency)}
              color="success"
            />
          </Grid>
        </Grid>

        {/* Cost distribution bars */}
        <Box>
          {[
            { label: 'Materials', value: materialTotal, color: 'primary' },
            { label: 'Labor', value: costs.labor, color: 'info' },
            { label: 'Equipment', value: costs.equipment, color: 'warning' },
            { label: 'Overhead', value: costs.overhead, color: 'secondary' },
            { label: 'Contingency', value: costs.contingency, color: 'success' },
          ].map((item) => (
            <Box key={item.label} mb={1}>
              <Box display="flex" justifyContent="space-between" mb={0.5}>
                <Typography variant="caption" color="text.secondary">
                  {item.label}
                </Typography>
                <Typography variant="caption" fontWeight={600}>
                  {share(item.value)}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={share(item.value)}
                color={item.color}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Box>
          ))}
        </Box>

        <Typography variant="caption" color="text.secondary" display="block" mt={2}>
          Estimates scale with model geometry and simulated sensor risk. Figures are indicative and
          intended for planning support, not for contractual use.
        </Typography>
      </CardContent>
    </Card>
  );
}
