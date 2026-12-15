import { Card, CardContent, Typography } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function TimelineChart({ breakdown = [] }) {
  if (!breakdown || breakdown.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body2" color="text.secondary" align="center">
            No timeline data available
          </Typography>
        </CardContent>
      </Card>
    )
  }

  const chartData = breakdown.map((item) => ({
    task: item.task || 'Unknown',
    days: item.days || 0,
    workers: item.workers || 0,
  }))

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Timeline Breakdown
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="task" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="days" fill="#1976d2" name="Days" />
            <Bar dataKey="workers" fill="#9c27b0" name="Workers" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

