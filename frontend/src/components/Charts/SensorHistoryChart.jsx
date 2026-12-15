import { Card, CardContent, Typography } from '@mui/material'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

export default function SensorHistoryChart({ readings = [] }) {
  if (!readings || readings.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body2" color="text.secondary" align="center">
            No sensor readings available
          </Typography>
        </CardContent>
      </Card>
    )
  }

  const chartData = readings.slice(-20).map((reading, index) => ({
    index: index + 1,
    time: reading.at ? new Date(reading.at).toLocaleTimeString() : `Reading ${index + 1}`,
    tempC: reading.tempC || 0,
    humidity: reading.humidity || 0,
    vibration: (reading.vibration || 0) * 100, // Scale to percentage
    crackScore: (reading.crackScore || 0) * 100, // Scale to percentage
  }))

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Sensor History
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" angle={-45} textAnchor="end" height={80} />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="tempC"
              stroke="#f44336"
              name="Temperature (°C)"
              dot={false}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="humidity"
              stroke="#2196f3"
              name="Humidity (%)"
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="vibration"
              stroke="#ff9800"
              name="Vibration (%)"
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="crackScore"
              stroke="#9c27b0"
              name="Crack Score (%)"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

