export function predictRisk(lastReading) {
  const { tempC, humidity, vibration, crackScore } = lastReading;

  // normalized risk
  const risk =
    0.35 * (vibration / 1.2) +
    0.45 * (crackScore / 1.0) +
    0.15 * (humidity / 100) +
    0.05 * (tempC / 60);

  const failureRisk = Math.max(0, Math.min(1, risk));

  const healthScore = Math.round(100 - failureRisk * 100);
  const remainingUsefulLifeDays = Math.max(0, Math.round(180 - failureRisk * 180));

  // Generate NLP description using if-else logic
  let description = "";
  if (failureRisk < 0.3) {
    description = `The equipment is in excellent condition with a health score of ${healthScore}%. The failure risk is low at ${(failureRisk * 100).toFixed(1)}%, and it has approximately ${remainingUsefulLifeDays} days of useful life remaining. Continue regular maintenance to sustain this performance.`;
  } else if (failureRisk < 0.6) {
    description = `The equipment shows moderate wear with a health score of ${healthScore}%. There's a ${(failureRisk * 100).toFixed(1)}% chance of failure, and about ${remainingUsefulLifeDays} days left before potential issues. Consider scheduling an inspection soon.`;
  } else {
    description = `The equipment requires immediate attention with a health score of ${healthScore}%. The failure risk is high at ${(failureRisk * 100).toFixed(1)}%, and only ${remainingUsefulLifeDays} days of useful life remain. Urgent maintenance is recommended to prevent breakdowns.`;
  }

  return {
    failureRisk,
    healthScore,
    remainingUsefulLifeDays,
    description,
  };
}
