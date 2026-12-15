import { create } from 'zustand';

// PIM State interface (converted to JS)
const PIMState = {
  // Model data
  model: null,
  modelUrl: null,
  isModelLoading: false,

  // Sensor conditions (controlled by sliders)
  sensors: {},

  // Computed values (recalculated dynamically)
  health: {},
  alerts: [],
  costs: {},
  maintenance: {},

  // Actions
  setModel: () => {},
  setModelLoading: () => {},
  updateSensor: () => {},
  setSensors: () => {},
  clearModel: () => {},
};

const defaultSensors = {
  temperature: 35,
  humidity: 45,
  vibration: 25,
  loadStress: 30,
  crackSeverity: 15,
  corrosionLevel: 20,
  moisturePenetration: 25,
};

const defaultHealth = {
  healthScore: 85,
  failureRisk: 15,
  remainingUsefulLife: 48,
  riskCategory: 'Safe',
  confidenceLevel: 92,
};

const defaultCosts = {
  materials: {
    cement: { quantity: 0, unit: 'tons', cost: 0 },
    steel: { quantity: 0, unit: 'tons', cost: 0 },
    concrete: { quantity: 0, unit: 'm³', cost: 0 },
    other: { quantity: 0, unit: 'units', cost: 0 },
  },
  labor: 0,
  equipment: 0,
  overhead: 0,
  contingency: 0,
  totalCost: 0,
};

const defaultMaintenance = {
  estimatedDuration: 0,
  workforceSize: 0,
  priorityTasks: [],
  totalCost: 0,
};

// Calculate health score based on sensor conditions and geometry
function calculateHealth(sensors, geometry) {
  const weights = {
    temperature: 0.12,
    humidity: 0.10,
    vibration: 0.18,
    loadStress: 0.20,
    crackSeverity: 0.18,
    corrosionLevel: 0.12,
    moisturePenetration: 0.10,
  };

  // Calculate weighted risk score
  let riskScore = 0;
  Object.keys(weights).forEach((key) => {
    const sensorKey = key;
    riskScore += sensors[sensorKey] * weights[sensorKey];
  });

  // Adjust based on structural complexity
  if (geometry) {
    const complexityFactor = Math.min(geometry.structuralComplexityScore / 100, 1);
    riskScore = riskScore * (1 + complexityFactor * 0.2);
  }

  // Normalize to 0-100
  riskScore = Math.min(Math.max(riskScore, 0), 100);
  const healthScore = 100 - riskScore;

  // Determine risk category
  let riskCategory = 'Safe';
  if (healthScore < 40) riskCategory = 'Critical';
  else if (healthScore < 70) riskCategory = 'Warning';

  // Calculate remaining useful life (in months)
  const remainingUsefulLife = Math.max(
    Math.round((healthScore / 100) * 60 + (Math.random() * 12 - 6)),
    1
  );

  // Confidence level based on sensor data completeness
  const avgSensorValue = Object.values(sensors).reduce((a, b) => a + b, 0) / Object.values(sensors).length;
  const confidenceLevel = Math.round(85 + (Math.random() * 10) - (avgSensorValue > 70 ? 5 : 0));

  return {
    healthScore: Math.round(healthScore),
    failureRisk: Math.round(riskScore),
    remainingUsefulLife,
    riskCategory,
    confidenceLevel: Math.min(confidenceLevel, 98),
  };
}

// Generate alerts based on conditions
function generateAlerts(sensors, geometry) {
  const alerts = [];
  const now = new Date();

  if (sensors.loadStress > 60) {
    alerts.push({
      id: 'alert-stress-1',
      type: 'stress',
      severity: sensors.loadStress > 80 ? 'critical' : 'high',
      title: 'High Structural Stress Detected',
      description: `Load stress at ${sensors.loadStress}% - exceeds safety threshold`,
      component: 'Primary Load-Bearing Elements',
      recommendedAction: 'Schedule immediate structural inspection and load redistribution analysis',
      timestamp: now,
    });
  }

  if (sensors.crackSeverity > 50) {
    alerts.push({
      id: 'alert-crack-1',
      type: 'crack',
      severity: sensors.crackSeverity > 75 ? 'critical' : 'medium',
      title: 'Crack Progression Risk',
      description: `Crack severity index at ${sensors.crackSeverity}% - monitoring required`,
      component: 'Surface and Subsurface Structures',
      recommendedAction: 'Deploy crack monitoring sensors and schedule repair assessment',
      timestamp: now,
    });
  }

  if (sensors.corrosionLevel > 45) {
    alerts.push({
      id: 'alert-corrosion-1',
      type: 'corrosion',
      severity: sensors.corrosionLevel > 70 ? 'high' : 'medium',
      title: 'Corrosion Activity Elevated',
      description: `Corrosion level at ${sensors.corrosionLevel}% - treatment recommended`,
      component: 'Metal Reinforcement Elements',
      recommendedAction: 'Apply corrosion inhibitors and protective coating',
      timestamp: now,
    });
  }

  if (sensors.vibration > 55) {
    alerts.push({
      id: 'alert-vibration-1',
      type: 'overload',
      severity: sensors.vibration > 80 ? 'critical' : 'medium',
      title: 'Abnormal Vibration Patterns',
      description: `Vibration intensity at ${sensors.vibration}% - potential dynamic loading issue`,
      component: 'Foundation and Support Structures',
      recommendedAction: 'Conduct vibration analysis and check for loose connections',
      timestamp: now,
    });
  }

  if (sensors.moisturePenetration > 50 && sensors.humidity > 60) {
    alerts.push({
      id: 'alert-moisture-1',
      type: 'moisture',
      severity: sensors.moisturePenetration > 75 ? 'high' : 'medium',
      title: 'Moisture Ingress Warning',
      description: `Combined moisture penetration (${sensors.moisturePenetration}%) and humidity (${sensors.humidity}%) elevated`,
      component: 'Waterproofing and Envelope Systems',
      recommendedAction: 'Inspect waterproofing membranes and drainage systems',
      timestamp: now,
    });
  }

  return alerts;
}

// Calculate costs based on geometry and risk
function calculateCosts(geometry, health) {
  if (!geometry) return defaultCosts;

  const riskMultiplier = 1 + (health.failureRisk / 100) * 0.5;
  const volumeFactor = geometry.totalVolume / 1000; // Normalize

  // Material calculations based on geometry
  const cementQty = Math.round(geometry.totalVolume * 0.15 * riskMultiplier);
  const steelQty = Math.round(geometry.totalSurfaceArea * 0.02 * riskMultiplier);
  const concreteQty = Math.round(geometry.totalVolume * 0.4 * riskMultiplier);

  // Cost rates (in currency units)
  const cementCost = cementQty * 85;
  const steelCost = steelQty * 650;
  const concreteCost = concreteQty * 120;
  const otherCost = geometry.componentCount * 250;

  const materialTotal = cementCost + steelCost + concreteCost + otherCost;
  const labor = materialTotal * 0.35;
  const equipment = materialTotal * 0.15;
  const overhead = materialTotal * 0.12;
  const contingency = materialTotal * 0.08;

  return {
    materials: {
      cement: { quantity: cementQty, unit: 'tons', cost: cementCost },
      steel: { quantity: steelQty, unit: 'tons', cost: steelCost },
      concrete: { quantity: concreteQty, unit: 'm³', cost: concreteCost },
      other: { quantity: geometry.componentCount, unit: 'components', cost: otherCost },
    },
    labor,
    equipment,
    overhead,
    contingency,
    totalCost: materialTotal + labor + equipment + overhead + contingency,
  };
}

// Calculate maintenance plan
function calculateMaintenance(geometry, health, alerts) {
  if (!geometry) return defaultMaintenance;

  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;
  const highAlerts = alerts.filter(a => a.severity === 'high').length;

  // Duration based on complexity and alerts
  const baseDuration = Math.ceil(geometry.structuralComplexityScore / 10);
  const alertDuration = criticalAlerts * 5 + highAlerts * 2;
  const estimatedDuration = baseDuration + alertDuration + Math.ceil((100 - health.healthScore) / 20);

  // Workforce based on component count and urgency
  const baseWorkforce = Math.ceil(geometry.componentCount / 10);
  const urgencyMultiplier = health.riskCategory === 'Critical' ? 1.5 : health.riskCategory === 'Warning' ? 1.2 : 1;
  const workforceSize = Math.ceil(baseWorkforce * urgencyMultiplier);

  // Generate priority tasks
  const priorityTasks = alerts.slice(0, 5).map((alert, index) => ({
    id: `task-${index + 1}`,
    name: alert.title,
    priority: alert.severity === 'critical' ? 'urgent' :
              alert.severity === 'high' ? 'high' :
              alert.severity === 'medium' ? 'medium' : 'low',
    estimatedHours: alert.severity === 'critical' ? 40 : alert.severity === 'high' ? 24 : 16,
    requiredSkills: [
      alert.type === 'stress' ? 'Structural Engineer' :
      alert.type === 'crack' ? 'Repair Specialist' :
      alert.type === 'corrosion' ? 'Corrosion Technician' :
      alert.type === 'moisture' ? 'Waterproofing Expert' : 'General Technician'
    ],
  }));

  const totalCost = priorityTasks.reduce((sum, task) => sum + task.estimatedHours * 75, 0) * workforceSize;

  return {
    estimatedDuration,
    workforceSize,
    priorityTasks,
    totalCost,
  };
}

const usePIMStore = create((set, get) => ({
  model: null,
  modelUrl: null,
  isModelLoading: false,
  sensors: defaultSensors,
  health: defaultHealth,
  alerts: [],
  costs: defaultCosts,
  maintenance: defaultMaintenance,

  setModel: (model, url) => {
    const state = get();

    if (model && model.geometry) {
      // Model with geometry data (after analysis)
      const health = calculateHealth(state.sensors, model.geometry);
      const alerts = generateAlerts(state.sensors, model.geometry);
      const costs = calculateCosts(model.geometry, health);
      const maintenance = calculateMaintenance(model.geometry, health, alerts);

      set({
        model,
        modelUrl: url,
        isModelLoading: false,
        health,
        alerts,
        costs,
        maintenance,
      });
    } else {
      // Just setting URL (before analysis)
      set({
        model,
        modelUrl: url,
        isModelLoading: false,
      });
    }
  },

  updateModelGeometry: (geometry, meshes) => {
    const state = get();
    const updatedModel = {
      ...state.model,
      geometry,
      meshes,
    };

    const health = calculateHealth(state.sensors, geometry);
    const alerts = generateAlerts(state.sensors, geometry);
    const costs = calculateCosts(geometry, health);
    const maintenance = calculateMaintenance(geometry, health, alerts);

    set({
      model: updatedModel,
      health,
      alerts,
      costs,
      maintenance,
    });
  },

  setModelLoading: (loading) => set({ isModelLoading: loading }),

  updateSensor: (key, value) => {
    const state = get();
    const newSensors = { ...state.sensors, [key]: value };
    const geometry = state.model?.geometry || null;
    const health = calculateHealth(newSensors, geometry);
    const alerts = generateAlerts(newSensors, geometry);
    const costs = calculateCosts(geometry, health);
    const maintenance = calculateMaintenance(geometry, health, alerts);

    set({
      sensors: newSensors,
      health,
      alerts,
      costs,
      maintenance,
    });
  },

  setSensors: (sensors) => {
    const state = get();
    const newSensors = { ...state.sensors, ...sensors };
    const geometry = state.model?.geometry || null;
    const health = calculateHealth(newSensors, geometry);
    const alerts = generateAlerts(newSensors, geometry);
    const costs = calculateCosts(geometry, health);
    const maintenance = calculateMaintenance(geometry, health, alerts);

    set({
      sensors: newSensors,
      health,
      alerts,
      costs,
      maintenance,
    });
  },

  clearModel: () => set({
    model: null,
    modelUrl: null,
    isModelLoading: false,
    health: defaultHealth,
    alerts: [],
    costs: defaultCosts,
    maintenance: defaultMaintenance,
  }),
}));

export default usePIMStore;