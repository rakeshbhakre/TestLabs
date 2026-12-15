import usePIMStore from '/src/store/pimStore';
import { Slider, Card, CardContent, Typography, Box } from '@mui/material';
import ThermometerIcon from '@mui/icons-material/Thermostat';
import OpacityIcon from '@mui/icons-material/Opacity';
import VibrationIcon from '@mui/icons-material/Vibration';
import SpeedIcon from '@mui/icons-material/Speed';
import WarningIcon from '@mui/icons-material/Warning';
import ShieldIcon from '@mui/icons-material/Security';
import CloudIcon from '@mui/icons-material/Cloud';

function SensorSlider({ label, icon, value, onChange, unit = '%', color }) {
  const getStatusColor = (val) => {
    if (val < 30) return 'success.main';
    if (val < 60) return 'warning.main';
    return 'error.main';
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent sx={{ pb: 2 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Box display="flex" alignItems="center" gap={1}>
            <Box sx={{ p: 1, borderRadius: 1, bgcolor: `${color}.light` }}>
              {icon}
            </Box>
            <Typography variant="body2" fontWeight="medium">{label}</Typography>
          </Box>
          <Typography variant="h6" sx={{ color: getStatusColor(value) }}>
            {value}{unit}
          </Typography>
        </Box>
        <Slider
          value={value}
          onChange={(_, newValue) => onChange(newValue)}
          min={0}
          max={100}
          step={1}
          sx={{ color }}
        />
        <Box display="flex" justifyContent="space-between" mt={1}>
          <Typography variant="caption" color="text.secondary">Low</Typography>
          <Typography variant="caption" color="text.secondary">High</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export function SensorSliders() {
  const { sensors, updateSensor } = usePIMStore();

  const sensorConfig = [
    { key: 'temperature', label: 'Temperature', icon: <ThermometerIcon />, color: 'warning' },
    { key: 'humidity', label: 'Humidity', icon: <OpacityIcon />, color: 'info' },
    { key: 'vibration', label: 'Vibration', icon: <VibrationIcon />, color: 'success' },
    { key: 'loadStress', label: 'Load Stress', icon: <SpeedIcon />, color: 'error' },
    { key: 'crackSeverity', label: 'Crack Severity', icon: <WarningIcon />, color: 'warning' },
    { key: 'corrosionLevel', label: 'Corrosion Level', icon: <ShieldIcon />, color: 'grey' },
    { key: 'moisturePenetration', label: 'Moisture Penetration', icon: <CloudIcon />, color: 'info' },
  ];

  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h6">Sensor Conditions</Typography>
        <Typography variant="caption" sx={{ bgcolor: 'secondary.main', px: 1, py: 0.5, borderRadius: 1 }}>
          Live Simulation
        </Typography>
      </Box>

      {sensorConfig.map((sensor) => (
        <SensorSlider
          key={sensor.key}
          label={sensor.label}
          icon={sensor.icon}
          value={sensors[sensor.key]}
          onChange={(value) => updateSensor(sensor.key, value)}
          unit={sensor.unit || '%'}
          color={sensor.color}
        />
      ))}

      <Typography variant="caption" color="text.secondary" textAlign="center" display="block" mt={2}>
        Adjust sliders to simulate different environmental conditions
      </Typography>
    </Box>
  );
}