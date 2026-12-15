import { Card, CardContent, Typography } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function MetricChart({ data }) {
  if (!data || Object.keys(data).length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body2" color="text.secondary" align="center">
            No data available
          </Typography>
        </CardContent>
      </Card>
    )
  }

  const chartData = [
    {
      name: 'Surface Area',
      value: data.surfaceAreaSqM || 0,
      unit: 'sq.m',
    },
    {
      name: 'Volume',
      value: data.volumeCuM || 0,
      unit: 'cu.m',
    },
    {
      name: 'Height',
      value: data.boundingBox?.heightM || 0,
      unit: 'm',
    },
    {
      name: 'Width',
      value: data.boundingBox?.widthM || 0,
      unit: 'm',
    },
    {
      name: 'Depth',
      value: data.boundingBox?.depthM || 0,
      unit: 'm',
    },
  ]

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Geometry Metrics
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip
              formatter={(value, name) => [
                `${value.toFixed(2)} ${chartData.find((d) => d.name === name)?.unit || ''}`,
                name,
              ]}
            />
            <Legend />
            <Bar dataKey="value" fill="#1976d2" name="Value" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

