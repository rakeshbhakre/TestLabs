/**
 * Convert geometry metrics to BOQ using assumptions.
 */
export function computeBOQ(geometry) {
  const wallThicknessM = 0.23; // assumption

  const wallArea = geometry.surfaceAreaSqM * 0.55; // assumption: 55% is wall surfaces
  const volume = geometry.volumeCuM;

  const concreteVolume = volume * 0.30; // 30% RCC
  const cementBags = Math.round(concreteVolume * 8); // 8 bags per m³
  const steelKg = Math.round(concreteVolume * 100); // 100 kg per m³

  const brickVolume = wallArea * wallThicknessM;
  const bricks = Math.round(brickVolume * 500); // 500 bricks per m³

  const paintAreaSqFt = wallArea * 10.7639 * 2; // inside + outside
  const paintLitres = Math.round(paintAreaSqFt / 100);

  return {
    cementBags,
    steelKg,
    bricks,
    paintLitres,
    glassSqFt: (geometry.components?.windows || 0) * 15, // approx
    woodSqFt: (geometry.components?.doors || 0) * 25,    // approx
  };
}
