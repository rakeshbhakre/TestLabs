export function computeEstimate(boq, rateCard) {
  const m = rateCard.materials;
  const l = rateCard.labor;

  const materialCost =
    boq.cementBags * m.cement_bag +
    boq.steelKg * m.steel_kg +
    boq.bricks * m.brick_piece +
    boq.paintLitres * m.paint_litre +
    boq.glassSqFt * (m.glass_sqft || 0) +
    boq.woodSqFt * (m.wood_sqft || 0);

  // labor cost heuristic
  const laborCost = Math.round(materialCost * 0.35); // 35% heuristic
  const equipmentCost = Math.round(materialCost * 0.05); // 5%
  const overheadCost = Math.round(materialCost * 0.08); // 8%

  const totalCost = materialCost + laborCost + equipmentCost + overheadCost;

  // Timeline estimation
  const masons = 8;
  const painters = 4;

  const daysBrick = Math.ceil(boq.bricks / (masons * 500));
  const daysPaint = Math.ceil((boq.paintLitres * 100) / (painters * 400));
  const durationDays = daysBrick + daysPaint + 20; // +20 days for foundations+finishing

  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);

  const timeline = {
    durationDays,
    workersRecommended: masons + painters + 6,
    startDate,
    endDate,
    breakdown: [
      { task: "Brickwork", days: daysBrick, workers: masons },
      { task: "Painting", days: daysPaint, workers: painters },
      { task: "Foundation + Finishing", days: 20, workers: 10 },
    ],
  };

  return {
    costing: {
      materialCost,
      laborCost,
      equipmentCost,
      overheadCost,
      totalCost,
      currency: rateCard.currency || "INR",
    },
    timeline,
  };
}
