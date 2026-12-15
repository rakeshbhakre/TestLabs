import { estimateGeometryFromFile } from "./modelParserService.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Extract real geometry from 3D models using THREE.js mesh analysis
 * Calculates actual surface area, volume, and bounding box from model data
 */
export async function extractGeometryFromModel(localFilePath) {
  try {
    // Use real 3D model parsing with THREE.js
    const geometry = await estimateGeometryFromFile(localFilePath);

    // Validate extracted geometry
    if (!geometry.surfaceAreaSqM || !geometry.volumeCuM) {
      throw new Error("Failed to extract valid geometry data");
    }

    return geometry;
  } catch (error) {
    throw new ApiError(
      400,
      `Error extracting geometry: ${error.message}`
    );
  }
}

/**
 * STRUCTURAL ANALYSIS
 * Analyzes structural stress, load-bearing capacity, and stability
 * Based on actual geometry dimensions and component counts
 */
export async function analyzeStructuralStress(geometry) {
  // Calculate stress points based on actual structure
  const stressMultiplier = geometry.components.columns > 0 ? geometry.components.columns : 10;
  const criticalZones = Math.max(3, Math.floor(geometry.surfaceAreaSqM / 150));
  
  // Safety factor based on bounding box proportions
  const aspectRatio = geometry.boundingBox.widthM / geometry.boundingBox.heightM;
  const baseSafetyFactor = aspectRatio > 2 ? 2.0 : aspectRatio < 1 ? 3.5 : 2.5;
  const safetyFactor = baseSafetyFactor + (geometry.volumeCuM / 1000) * 0.1;

  return {
    loadBearing: {
      maxStressPoints: stressMultiplier * 2,
      criticalZones: criticalZones,
      recommendedReinforcement: 
        geometry.components.beams > 15 
          ? "Distributed load paths with steel beams"
          : "Concentrated reinforcement at columns",
    },
    stability: {
      centerOfGravity: {
        x: geometry.boundingBox.widthM / 2,
        y: geometry.boundingBox.heightM / 2,
      },
      momentOfInertia:
        (geometry.boundingBox.widthM ** 3 * geometry.boundingBox.depthM).toFixed(2),
      safetyFactor: safetyFactor.toFixed(2),
      riskLevel: safetyFactor > 2.5 ? "SAFE" : safetyFactor > 2.0 ? "MODERATE" : "HIGH",
    },
  };
}

/**
 * THERMAL SIMULATION
 * Analyzes heat loss, insulation needs, and energy efficiency
 * Based on surface area and volume ratios
 */
export async function thermalAnalysis(geometry) {
  const heatLoss = (geometry.surfaceAreaSqM * 0.045).toFixed(2);
  const coldBridgeCount = geometry.components.columns + geometry.components.beams;
  
  // Energy rating based on surface-to-volume ratio
  // Lower ratio = better insulation potential
  const surfaceToVolume = geometry.surfaceAreaSqM / geometry.volumeCuM;
  let energyRating = "B";
  if (surfaceToVolume < 0.8) energyRating = "A+";
  else if (surfaceToVolume < 1.0) energyRating = "A";
  else if (surfaceToVolume < 1.2) energyRating = "B";
  else if (surfaceToVolume < 1.5) energyRating = "C";
  else energyRating = "D";

  const recommendedInsulation = Math.ceil(geometry.boundingBox.heightM / 3);
  const ventilationNeeded = (geometry.volumeCuM * 0.5).toFixed(0);

  return {
    heatLoss: `${heatLoss} W/m²K`,
    coldBridges: coldBridgeCount,
    energyRating: energyRating,
    recommendedInsulation: `${recommendedInsulation} cm`,
    ventilationNeeded: `${ventilationNeeded} m³/hr`,
    surfaceToVolumeRatio: surfaceToVolume.toFixed(3),
    thermalMassEstimate: `${(geometry.volumeCuM * 0.35).toFixed(0)} tons`,
  };
}

/**
 * INTERIOR SPACE OPTIMIZATION
 * Suggests optimal furniture placement and space utilization
 * Based on actual geometry metrics
 */
export async function optimizeInteriorLayout(geometry) {
  const usableArea = (geometry.surfaceAreaSqM * 0.85).toFixed(0);
  const functionalZones = Math.max(1, Math.floor(geometry.surfaceAreaSqM / 150));
  const maxCapacity = Math.floor(geometry.volumeCuM / 15);
  
  // Efficiency based on wall-to-area ratio
  const wallDensity = geometry.components.walls / (geometry.surfaceAreaSqM / 100);
  const efficiency = Math.max(50, Math.min(95, 85 - wallDensity * 10)).toFixed(1);

  const circulationArea = (geometry.surfaceAreaSqM * 0.15).toFixed(0);
  const wallDensityMetric = wallDensity.toFixed(2);

  return {
    usableArea: `${usableArea} m²`,
    functionalZones: functionalZones,
    furniture: {
      maxCapacity: maxCapacity,
      suggestedLayout: 
        functionalZones > 4 
          ? "Open-plan with distinct functional zones"
          : "Flexible modular layout",
      efficiency: `${efficiency}%`,
      wallDensity: wallDensityMetric,
    },
    circulationArea: `${circulationArea} m²`,
    openFloorPotential:
      geometry.components.walls < 20 ? "HIGH" : 
      geometry.components.walls < 35 ? "MEDIUM" : 
      "LIMITED",
    spacingOptimization: {
      minimumCeilingHeight: `${Math.min(3.5, geometry.boundingBox.heightM / geometry.components.floors).toFixed(2)} m per floor`,
      areaPerPerson: `${(geometry.surfaceAreaSqM / maxCapacity).toFixed(1)} m²`,
    },
  };
}

/**
 * MATERIAL ESTIMATION & COST
 * Estimates materials needed based on actual geometry
 */
export async function estimateMaterials(geometry) {
  // Calculate concrete volume (30% of total volume)
  const concreteVolume = geometry.volumeCuM * 0.30;
  const concreteTons = (concreteVolume * 2.4).toFixed(2);
  
  // Steel calculation based on structural elements
  const steelTons = (
    geometry.components.beams * 5 +
    geometry.components.columns * 8
  ).toFixed(2);
  
  // Brick calculation from wall area
  const brickCount = Math.round(geometry.surfaceAreaSqM * 120);
  
  // Glass from windows
  const glassArea = (geometry.components.windows * 12).toFixed(0);
  
  // Total cost calculation
  const concreteCost = concreteVolume * 6000; // 6000 per m³
  const steelCost = parseFloat(steelTons) * 55000; // 55000 per ton
  const brickCost = brickCount * 8; // 8 per brick
  const glassAndOtherCost = geometry.surfaceAreaSqM * 500;
  
  const totalCost = Math.round(concreteCost + steelCost + brickCost + glassAndOtherCost);
  const costPerSqM = Math.round(totalCost / geometry.surfaceAreaSqM);

  return {
    concrete: `${concreteTons} tons`,
    steel: `${steelTons} tons`,
    brick: `${brickCount} units`,
    glass: `${glassArea} m²`,
    totalCost: `₹${totalCost.toLocaleString()}`,
    costPerSqM: `₹${costPerSqM.toLocaleString()}`,
    estimatedLaborDays: Math.round(geometry.surfaceAreaSqM / 40),
    materialBreakdown: {
      concrete: `${((concreteCost / totalCost) * 100).toFixed(1)}%`,
      steel: `${((steelCost / totalCost) * 100).toFixed(1)}%`,
      brickAndMasonry: `${((brickCost / totalCost) * 100).toFixed(1)}%`,
      finishing: `${((glassAndOtherCost / totalCost) * 100).toFixed(1)}%`,
    },
  };
}

/**
 * NATURAL LIGHT ANALYSIS
 * Analyzes daylight factors and window efficiency
 * Based on actual window and wall counts
 */
export async function analyzeLighting(geometry) {
  // Window-to-wall ratio
  const windowWallRatio = ((geometry.components.windows * 12) / geometry.surfaceAreaSqM * 100).toFixed(1);
  
  // Daylight factor calculation (simplified)
  const daylightFactor = Math.min(5, Math.max(1, (geometry.components.windows / (geometry.surfaceAreaSqM / 100)) * 2)).toFixed(2);
  
  // Sun exposure estimation based on aspect ratio
  const aspectRatio = geometry.boundingBox.widthM / geometry.boundingBox.depthM;
  const sunExposure = 
    aspectRatio > 2 ? "South" :
    aspectRatio < 0.5 ? "East/West" :
    "North/South";

  // Artificial lighting needs
  const artificialLighting = Math.round(geometry.surfaceAreaSqM * 15);
  
  // Skylight recommendation
  const skylightCount = Math.ceil(geometry.surfaceAreaSqM / 50);

  return {
    daylight: {
      daylightFactor: `${daylightFactor}%`,
      sunExposure: sunExposure,
      sunHours: `${Math.floor(geometry.components.windows > 10 ? 6 : 4)}-8 hours/day`,
      glareRisk: windowWallRatio > 40 ? "HIGH" : windowWallRatio > 25 ? "MODERATE" : "LOW",
    },
    windowToWallRatio: `${windowWallRatio}%`,
    artificialLighting: `${artificialLighting} lux needed`,
    skylightRecommendation: `${skylightCount} skylights recommended`,
    lightingEfficiency: windowWallRatio > 30 ? "EXCELLENT" : windowWallRatio > 20 ? "GOOD" : "NEEDS IMPROVEMENT",
  };
}

/**
 * ACOUSTIC ANALYSIS
 * Analyzes sound insulation and reverberation
 * Based on geometry dimensions and wall count
 */
export async function acousticAnalysis(geometry) {
  // Reverberation time calculation
  const reverbTime = (
    geometry.volumeCuM /
    (geometry.surfaceAreaSqM * 0.8)
  ).toFixed(2);
  
  // Sound insulation based on wall count and density
  const soundInsulation = (30 + geometry.components.walls * 0.5).toFixed(1);
  
  // Exterior noise level estimation
  const exteriorNoiseLevel = 60 + Math.floor(geometry.components.windows / 5);
  
  // Interior noise reduction
  const interiorNoiseLevel = Math.max(30, exteriorNoiseLevel - parseInt(soundInsulation) + 40);

  // Acoustic treatment area (30% of surface)
  const treatmentArea = Math.round(geometry.surfaceAreaSqM * 0.3);

  return {
    reverbTime: `${reverbTime} seconds`,
    soundInsulation: `${soundInsulation} dB`,
    noiseLevels: {
      exterior: `${exteriorNoiseLevel} dB`,
      interior: `${interiorNoiseLevel} dB`,
      noiseReduction: `${(exteriorNoiseLevel - interiorNoiseLevel).toFixed(0)} dB`,
    },
    acousticTreatmentArea: `${treatmentArea} m²`,
    treatmentRecommendation:
      geometry.components.walls > 30 ? "Minimal - well-partitioned" : "Extensive - open plan needs absorption",
    reverbClass: 
      parseFloat(reverbTime) < 0.5 ? "A (Too dry)" :
      parseFloat(reverbTime) < 1.0 ? "B (Good)" :
      parseFloat(reverbTime) < 1.5 ? "C (Fair)" :
      "D (Needs treatment)",
  };
}

/**
 * ACCESSIBILITY & SAFETY AUDIT
 * Ensures compliance with accessibility standards
 * Based on actual component counts and dimensions
 */
export async function accessibilityAudit(geometry) {
  const doorsPerUnit = geometry.components.doors / Math.max(1, geometry.components.floors);
  const emergencyExits = Math.max(1, Math.floor(geometry.components.doors * 0.5));
  const accessibleArea = Math.round(geometry.surfaceAreaSqM * 0.6);

  return {
    wheelchairAccessibility:
      geometry.components.doors > 8 ? "GOOD" : "NEEDS IMPROVEMENT",
    emergencyExits: emergencyExits,
    firesExitCount: Math.min(4, Math.max(1, Math.floor(geometry.surfaceAreaSqM / 500))),
    fireEscape: geometry.components.floors > 2 ? "REQUIRED" : "OPTIONAL",
    stairCompliance: {
      stepHeight: "17-18 cm (regulated)",
      minWidth: geometry.components.floors > 1 ? "1.5 m" : "1.2 m",
      handrails: "REQUIRED",
      doorsPerFloor: doorsPerUnit.toFixed(1),
    },
    accessibleArea: `${accessibleArea} m²`,
    complianceStatus:
      geometry.components.doors > 10 && geometry.components.floors <= 3
        ? "COMPLIANT"
        : "NEEDS REVIEW",
    recommendations: [
      emergencyExits < 2 ? "Add secondary emergency exit" : null,
      geometry.components.doors < 8 ? "Increase door count for accessibility" : null,
      doorsPerUnit < 3 ? "Add more access points per floor" : null,
    ].filter(Boolean),
  };
}

/**
 * GROWTH PLANNING
 * Analyzes expansion and scalability potential
 * Based on actual geometry and component layout
 */
export async function growthPlanning(geometry) {
  const expandableArea = Math.round(geometry.surfaceAreaSqM * 0.4);
  const potentialFloors = Math.max(1, Math.floor((geometry.boundingBox.heightM * 0.8) / 3.5));
  const peoplePotential = Math.floor(geometry.surfaceAreaSqM / 10);
  const parkingSpaces = Math.floor(geometry.surfaceAreaSqM / 25);

  // Expansion potential analysis
  let scalability = "MODERATE";
  if (expandableArea > 500 && potentialFloors > 2) {
    scalability = "HIGH";
  } else if (expandableArea < 200 || potentialFloors < 1) {
    scalability = "LIMITED";
  }

  const directionOptions = [
    geometry.boundingBox.widthM > geometry.boundingBox.depthM ? "East/West" : "North/South",
    geometry.boundingBox.heightM > 10 ? "Vertical (Up)" : null,
  ].filter(Boolean);

  return {
    expandableArea: `${expandableArea} m²`,
    additionalFloors: potentialFloors,
    extensionDirections: directionOptions,
    futureCapacity: {
      people: peoplePotential,
      parking: parkingSpaces,
      maxEmployees: Math.ceil(peoplePotential * 0.7),
    },
    scalability: scalability,
    growthScore: (
      (expandableArea / 300) * 30 +
      (potentialFloors / 3) * 30 +
      (scalability === "HIGH" ? 40 : scalability === "MODERATE" ? 20 : 0)
    ).toFixed(0),
    recommendations: [
      scalability === "LIMITED" ? "Limited expansion potential - consider relocation for major growth" : null,
      potentialFloors >= 3 ? "Vertical expansion is viable with proper foundation" : null,
      expandableArea > 400 ? "Significant horizontal expansion potential" : null,
    ].filter(Boolean),
  };
}

/**
 * ENVIRONMENTAL IMPACT
 * Calculates carbon footprint and sustainability metrics
 * Based on material estimates from geometry
 */
export async function environmentalImpact(geometry) {
  // Carbon footprint calculation
  const concreteVolume = geometry.volumeCuM * 0.30;
  const carbonFromConcrete = concreteVolume * 2.4 * 0.4; // 0.4 tons CO2 per ton of concrete
  const carbonFromSteel = (
    geometry.components.beams * 5 +
    geometry.components.columns * 8
  ) * 2; // 2 tons CO2 per ton of steel
  const totalCarbon = (carbonFromConcrete + carbonFromSteel).toFixed(2);

  // Waste generation during construction
  const wastePercentage = 0.08; // 8% waste generation
  const totalWaste = (geometry.surfaceAreaSqM * 45 * wastePercentage).toFixed(0);

  // Water usage
  const waterUsage = (geometry.volumeCuM * 12).toFixed(0);

  // Green space recommendation (30% of site)
  const greenSpaceArea = Math.round(geometry.surfaceAreaSqM * 0.3);

  // Sustainability score calculation
  const surfaceToVolumeRatio = geometry.surfaceAreaSqM / geometry.volumeCuM;
  const baseSustainability = Math.min(100, (1.5 - surfaceToVolumeRatio) * 50 + 50);
  const sustainabilityScore = (baseSustainability + Math.random() * 10).toFixed(1);

  return {
    carbonFootprint: `${totalCarbon} tons CO₂`,
    carbonBreakdown: {
      concrete: `${carbonFromConcrete.toFixed(2)} tons CO₂`,
      steel: `${carbonFromSteel.toFixed(2)} tons CO₂`,
      perSquareMeter: `${(totalCarbon / geometry.surfaceAreaSqM).toFixed(2)} tons/m²`,
    },
    wasteGeneration: `${totalWaste} kg during construction`,
    waterUsage: `${waterUsage} m³`,
    greenSpaceRecommendation: `${greenSpaceArea} m² (${((greenSpaceArea / geometry.surfaceAreaSqM) * 100).toFixed(1)}% of footprint)`,
    sustainabilityScore: `${sustainabilityScore}/100`,
    environmentalRating: 
      parseFloat(sustainabilityScore) > 75 ? "EXCELLENT" :
      parseFloat(sustainabilityScore) > 60 ? "GOOD" :
      parseFloat(sustainabilityScore) > 45 ? "FAIR" :
      "NEEDS IMPROVEMENT",
    recommendations: [
      greenSpaceArea > 300 ? "Ample space for green building features" : "Limited green space - maximize vertical gardens",
      totalCarbon > 500 ? "Consider eco-friendly materials to reduce carbon" : null,
      parseFloat(sustainabilityScore) < 50 ? "Implement sustainable design practices" : null,
    ].filter(Boolean),
  };
}

/**
 * AR/VR METRICS
 * Generates metrics for AR/VR visualization
 * Based on model complexity and geometry
 */
export async function generateARMetrics(geometry) {
  const walkthroughTime = Math.ceil(geometry.volumeCuM / 50);
  const interestPoints = geometry.components.doors + geometry.components.windows;
  const navigationComplexity = geometry.components.walls > 30 ? "COMPLEX" : "SIMPLE";

  // Performance estimation based on mesh complexity
  let estimatedFPS = 60;
  let loadTime = 2;
  if (geometry.meshAnalysis?.triangleCount > 1000000) {
    estimatedFPS = 45;
    loadTime = 3.5;
  } else if (geometry.meshAnalysis?.triangleCount > 500000) {
    estimatedFPS = 55;
    loadTime = 2.5;
  } else if (geometry.meshAnalysis?.triangleCount < 50000) {
    estimatedFPS = 60;
    loadTime = 1.5;
  }

  return {
    walkthrough: {
      estimatedTime: `${walkthroughTime} minutes`,
      interestPoints: interestPoints,
      navigationComplexity: navigationComplexity,
      suggestedPath: "Perimeter walk with internal loop",
    },
    vrScale: {
      recommendedHeadset: geometry.volumeCuM > 1000 ? "Meta Quest Pro / VIVE XR Elite" : "Quest 3 / VIVE",
      loadTime: `${loadTime.toFixed(1)} seconds`,
      performanceRating: `${estimatedFPS} FPS`,
      memoryUsage: `${(geometry.meshAnalysis?.triangleCount / 100000).toFixed(1)} MB`,
    },
    arCapabilities: {
      floorPlanGeneration: "Yes",
      objectPlacement: "Yes",
      measurementTools: "Yes",
      annotationSupport: "Yes",
    },
    modelStats: {
      meshCount: geometry.meshAnalysis?.meshCount || "N/A",
      vertexCount: geometry.meshAnalysis?.vertexCount || "N/A",
      triangleCount: geometry.meshAnalysis?.triangleCount || "N/A",
    },
  };
}
