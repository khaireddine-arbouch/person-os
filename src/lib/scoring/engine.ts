import type {
  FullAssessmentResult,
  ArchetypeResult,
  RiskMapResult,
  CareerAlignmentResult,
  FounderReadinessResult,
  BlindSpotResult,
  SkillStrategyResult,
} from "@/types/scoring";
import { generateValidityReport } from "@/lib/validation/checks";

interface ResponseData {
  questionId: string;
  value: string;
  responseTimeMs: number | null;
}

interface QuestionData {
  id: string;
  type: string;
  text: string;
  isAttentionCheck: boolean;
  expectedAnswer: string | null;
  contradictsWith: string | null;
  scoringConfig: any;
  options: { value: string; weight: number; text: string }[];
  tier: { number: number };
}

function getNumericValue(value: string): number {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
}

function getDimensionScores(
  responses: ResponseData[],
  questions: QuestionData[]
): Record<string, number[]> {
  const dimensions: Record<string, number[]> = {};

  for (const response of responses) {
    const question = questions.find((q) => q.id === response.questionId);
    if (!question?.scoringConfig) continue;

    const config = question.scoringConfig as any;
    const dimension = config.dimension;
    if (!dimension) continue;

    let score = 0;

    if (question.type === "LIKERT") {
      score = getNumericValue(response.value);
      if (config.invertScore) score = 6 - score;
    } else if (
      question.type === "MC_SINGLE" ||
      question.type === "TRADE_OFF"
    ) {
      const option = question.options.find(
        (o) => o.value === response.value
      );
      score = option?.weight ?? 0;
    } else if (question.type === "MC_MULTI") {
      const selected = response.value.split(",");
      for (const sel of selected) {
        const option = question.options.find((o) => o.value === sel.trim());
        score += option?.weight ?? 0;
      }
    } else if (question.type === "RANKING") {
      try {
        const rankings = JSON.parse(response.value) as string[];
        rankings.forEach((val, idx) => {
          const option = question.options.find((o) => o.value === val);
          if (option) score += option.weight * (rankings.length - idx);
        });
      } catch {
        score = 0;
      }
    }

    if (!dimensions[dimension]) dimensions[dimension] = [];
    dimensions[dimension].push(score);

    if (config.dimensions) {
      for (const dim of config.dimensions as string[]) {
        const dimWeight = config.weights?.[dim] ?? 1;
        if (!dimensions[dim]) dimensions[dim] = [];
        dimensions[dim].push(score * dimWeight);
      }
    }
  }

  return dimensions;
}

function average(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function normalize(value: number, min: number, max: number): number {
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

function computeArchetype(scores: Record<string, number>): ArchetypeResult {
  const archetypeMap: Record<string, string[]> = {
    "The Architect": ["systems_thinking", "mastery", "depth", "builder"],
    "The Strategist": ["power", "breadth", "strategist", "status"],
    "The Builder": ["builder", "autonomy", "ownership", "mastery"],
    "The Analyst": ["analyst", "depth", "security", "mastery"],
    "The Operator": ["operator_discipline", "strategic_patience", "security"],
    "The Maverick": ["autonomy", "risk_appetite", "founder_readiness", "impact"],
  };

  const archetypeScores: Record<string, number> = {};

  for (const [archetype, dims] of Object.entries(archetypeMap)) {
    const relevantScores = dims
      .map((d) => scores[d] ?? 50)
      .filter((s) => s > 0);
    archetypeScores[archetype] =
      relevantScores.length > 0 ? average(relevantScores) : 50;
  }

  const sorted = Object.entries(archetypeScores).sort(
    ([, a], [, b]) => b - a
  );

  const descriptions: Record<string, string> = {
    "The Architect":
      "Systems-level thinker who builds durable frameworks. Optimizes for depth, mastery, and structural elegance over quick wins.",
    "The Strategist":
      "Power-oriented with broad vision. Natural at positioning, leverage, and organizational influence.",
    "The Builder":
      "Driven by creation and ownership. Prefers autonomy and tangible output over process or politics.",
    "The Analyst":
      "Deep technical specialist who derives security from expertise depth. Cautious, methodical, and evidence-driven.",
    "The Operator":
      "Disciplined executor with high strategic patience. Excels in structured environments with clear metrics.",
    "The Maverick":
      "High risk appetite, founder-minded. Thrives in ambiguity and prizes impact over stability.",
  };

  return {
    primary: sorted[0][0],
    secondary: sorted[1][0],
    scores: archetypeScores,
    description: descriptions[sorted[0][0]] || "Unique profile blend.",
  };
}

function computeRiskMap(scores: Record<string, number>): RiskMapResult {
  const riskCapacity = normalize(
    average([
      scores.financial_stress_tolerance ?? 50,
      scores.loss_aversion ? 100 - (scores.loss_aversion ?? 50) : 50,
      scores.security ? 100 - (scores.security ?? 50) : 50,
    ]),
    0,
    100
  );

  const riskAppetite = normalize(
    average([
      scores.risk_appetite ?? 50,
      scores.autonomy ?? 50,
      scores.uncertainty_comfort ?? 50,
    ]),
    0,
    100
  );

  const mismatch = Math.abs(riskCapacity - riskAppetite) > 25;

  return {
    riskCapacity: Math.round(riskCapacity),
    riskAppetite: Math.round(riskAppetite),
    mismatchAlert: mismatch,
    mismatchDescription: mismatch
      ? `Your risk appetite (${Math.round(riskAppetite)}) significantly ${riskAppetite > riskCapacity ? "exceeds" : "falls below"} your risk capacity (${Math.round(riskCapacity)}). This mismatch can lead to ${riskAppetite > riskCapacity ? "overexposure to downside scenarios" : "missed opportunities from excessive caution"}.`
      : undefined,
    dimensions: {
      financialStressTolerance: Math.round(
        scores.financial_stress_tolerance ?? 50
      ),
      lossAversion: Math.round(scores.loss_aversion ?? 50),
      timeHorizon: Math.round(scores.time_horizon ?? 50),
      uncertaintyComfort: Math.round(scores.uncertainty_comfort ?? 50),
    },
  };
}

function computeCareerAlignment(
  scores: Record<string, number>
): CareerAlignmentResult {
  const paths = [
    {
      name: "Research-heavy AI",
      weights: {
        mastery: 0.3,
        depth: 0.25,
        analyst: 0.2,
        systems_thinking: 0.15,
        security: 0.1,
      },
    },
    {
      name: "Industry AI Engineer",
      weights: {
        mastery: 0.2,
        builder: 0.25,
        breadth: 0.2,
        operator_discipline: 0.2,
        security: 0.15,
      },
    },
    {
      name: "AI + Finance",
      weights: {
        wealth: 0.25,
        analyst: 0.2,
        risk_appetite: 0.2,
        strategist: 0.2,
        depth: 0.15,
      },
    },
    {
      name: "Industrial/Manufacturing Systems",
      weights: {
        builder: 0.25,
        operator_discipline: 0.25,
        systems_thinking: 0.2,
        security: 0.15,
        breadth: 0.15,
      },
    },
    {
      name: "Founder/Entrepreneur",
      weights: {
        founder_readiness: 0.25,
        autonomy: 0.2,
        risk_appetite: 0.2,
        builder: 0.15,
        strategist: 0.2,
      },
    },
  ];

  const pathScores = paths.map((path) => {
    let score = 0;
    for (const [dim, weight] of Object.entries(path.weights)) {
      score += (scores[dim] ?? 50) * weight;
    }
    return { name: path.name, score: Math.round(score) };
  });

  pathScores.sort((a, b) => b.score - a.score);

  const maxScore = Math.max(...pathScores.map((p) => p.score));
  const minScore = Math.min(...pathScores.map((p) => p.score));

  const pathResults = pathScores.map((p, idx) => {
    const percentile = normalize(p.score, minScore - 10, maxScore + 10);
    let recommendation: "RECOMMENDED" | "POSSIBLE" | "MISALIGNED";
    let explanation: string;

    if (idx < 3) {
      recommendation = idx === 0 ? "RECOMMENDED" : "POSSIBLE";
      explanation = `Strong alignment with your ${idx === 0 ? "primary" : "secondary"} motivational drivers.`;
    } else {
      recommendation = "MISALIGNED";
      explanation =
        "Low alignment with your core drives. Pursuing this path risks chronic dissatisfaction.";
    }

    return {
      name: p.name,
      score: p.score,
      percentile: Math.round(percentile),
      recommendation,
      explanation,
    };
  });

  return {
    paths: pathResults,
    topThree: pathResults.slice(0, 3).map((p) => p.name),
    rejectedTwo: pathResults.slice(3).map((p) => ({
      name: p.name,
      reason: p.explanation,
    })),
  };
}

function computeFounderReadiness(
  scores: Record<string, number>
): FounderReadinessResult {
  const indices = {
    founderReadiness: Math.round(
      average([
        scores.founder_readiness ?? 50,
        scores.autonomy ?? 50,
        scores.builder ?? 50,
      ])
    ),
    operatorDiscipline: Math.round(scores.operator_discipline ?? 50),
    strategicPatience: Math.round(scores.strategic_patience ?? 50),
    egoInterference: Math.round(scores.ego_interference ?? 50),
    decisionVelocity: Math.round(scores.decision_velocity ?? 50),
  };

  const overallScore = Math.round(
    average([
      indices.founderReadiness,
      indices.operatorDiscipline,
      indices.strategicPatience,
      100 - indices.egoInterference,
      indices.decisionVelocity,
    ])
  );

  const viabilityProbability = Math.round(
    normalize(overallScore, 20, 90) * 0.85
  );

  const weaknesses: string[] = [];
  if (indices.operatorDiscipline < 40)
    weaknesses.push("Low operational discipline — may struggle with execution consistency");
  if (indices.strategicPatience < 40)
    weaknesses.push("Low strategic patience — risk of premature pivots or abandonment");
  if (indices.egoInterference > 60)
    weaknesses.push("High ego interference — may resist critical feedback and course correction");
  if (indices.decisionVelocity < 40)
    weaknesses.push("Low decision velocity — analysis paralysis in high-stakes moments");
  if (indices.founderReadiness < 40)
    weaknesses.push("Core founder readiness below threshold — consider IC or co-founder role");

  return {
    overallScore,
    viabilityProbability,
    indices,
    structuralWeaknesses: weaknesses,
  };
}

function computeBlindSpots(scores: Record<string, number>): BlindSpotResult {
  const biases = {
    overconfidence: Math.round(
      average([
        scores.ego_interference ?? 50,
        scores.inflated_self_perception ?? 50,
      ])
    ),
    prestigeAddiction: Math.round(
      average([scores.prestige ?? 50, scores.status ?? 50])
    ),
    comfortSeeking: Math.round(
      average([
        scores.security ?? 50,
        100 - (scores.risk_appetite ?? 50),
      ])
    ),
    uncertaintyAvoidance: Math.round(
      100 - (scores.uncertainty_comfort ?? 50)
    ),
    inflatedSelfPerception: Math.round(
      scores.inflated_self_perception ?? 50
    ),
    analysisParalysis: Math.round(
      100 - (scores.decision_velocity ?? 50)
    ),
  };

  const heatmap = [
    {
      dimension: "Overconfidence",
      severity: biases.overconfidence,
      description:
        biases.overconfidence > 60
          ? "Elevated self-assessment relative to objective indicators. May underestimate risks."
          : "Self-assessment appears calibrated.",
    },
    {
      dimension: "Prestige Addiction",
      severity: biases.prestigeAddiction,
      description:
        biases.prestigeAddiction > 60
          ? "Strong pull toward status signals. May prioritize perception over substance."
          : "Moderate prestige orientation — within functional range.",
    },
    {
      dimension: "Comfort Seeking",
      severity: biases.comfortSeeking,
      description:
        biases.comfortSeeking > 60
          ? "Tendency to rationalize safe choices as strategic. Watch for avoidance masked as planning."
          : "Acceptable comfort-risk balance.",
    },
    {
      dimension: "Uncertainty Avoidance",
      severity: biases.uncertaintyAvoidance,
      description:
        biases.uncertaintyAvoidance > 60
          ? "High need for predictability. May miss asymmetric opportunities in ambiguous domains."
          : "Comfortable with moderate ambiguity.",
    },
    {
      dimension: "Inflated Self-Perception",
      severity: biases.inflatedSelfPerception,
      description:
        biases.inflatedSelfPerception > 60
          ? "Gap between self-assessed and likely actual capability level. Seek external calibration."
          : "Self-perception appears grounded.",
    },
    {
      dimension: "Analysis Paralysis",
      severity: biases.analysisParalysis,
      description:
        biases.analysisParalysis > 60
          ? "Tendency to over-analyze at the expense of action. Decision throughput may bottleneck progress."
          : "Decision-making pace is adequate.",
    },
  ];

  const frictionZones = heatmap
    .filter((h) => h.severity > 60)
    .map((h) => h.dimension);

  return { heatmap, frictionZones, biases };
}

function computeSkillStrategy(
  scores: Record<string, number>
): SkillStrategyResult {
  const depthScore = scores.depth ?? 50;
  const breadthScore = scores.breadth ?? 50;
  const ownershipScore = scores.ownership ?? 50;
  const employabilityScore = 100 - ownershipScore;

  let archetype: string;
  let description: string;
  let trajectory: string;

  if (depthScore > breadthScore && ownershipScore > 50) {
    archetype = "Deep Specialist → Founder";
    description =
      "Build unmatched technical depth, then leverage it to create a company around a hard problem.";
    trajectory =
      "Years 1-3: Master core domain. Years 4-6: Build reputation. Years 7-10: Launch.";
  } else if (depthScore > breadthScore) {
    archetype = "Deep Specialist → Authority";
    description =
      "Accumulate rare expertise and become the go-to authority in a niche.";
    trajectory =
      "Years 1-3: Specialize. Years 4-6: Publish and advise. Years 7-10: Monetize authority.";
  } else if (breadthScore > depthScore && ownershipScore > 50) {
    archetype = "T-Shaped Builder";
    description =
      "Broad skills with one deep spike. Ideal for product-minded founders.";
    trajectory =
      "Years 1-3: Breadth acquisition. Years 4-6: Deep spike. Years 7-10: Build & scale.";
  } else {
    archetype = "Portfolio Generalist";
    description =
      "Diverse skillset optimized for adaptability and market access.";
    trajectory =
      "Years 1-3: Explore domains. Years 4-6: Find intersection. Years 7-10: Own the intersection.";
  }

  return {
    archetype,
    description,
    compoundingTrajectory: trajectory,
    primaryVariables: Object.entries(scores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2)
      .map(([k]) => k.replace(/_/g, " ")),
  };
}

function generateExecutiveSummary(
  archetype: ArchetypeResult,
  risk: RiskMapResult,
  career: CareerAlignmentResult,
  founder: FounderReadinessResult,
  blindSpots: BlindSpotResult
): string {
  const topPath = career.paths[0];
  const riskProfile =
    risk.riskAppetite > 60 ? "high-risk-tolerant" : risk.riskAppetite > 40 ? "moderate-risk" : "risk-averse";

  let summary = `Profile: ${archetype.primary} (secondary: ${archetype.secondary}). `;
  summary += `${archetype.description} `;
  summary += `\n\nRisk profile: ${riskProfile} with ${risk.mismatchAlert ? "a significant capacity-appetite mismatch" : "aligned risk capacity and appetite"}. `;
  summary += `\n\nTop career alignment: ${topPath.name} (score: ${topPath.score}, ${topPath.percentile}th percentile). `;
  summary += `Recommended paths: ${career.topThree.join(", ")}. `;
  summary += `Misaligned: ${career.rejectedTwo.map((r) => r.name).join(", ")}. `;
  summary += `\n\nFounder viability: ${founder.viabilityProbability}%. `;

  if (founder.structuralWeaknesses.length > 0) {
    summary += `Key weaknesses: ${founder.structuralWeaknesses.join("; ")}. `;
  }

  if (blindSpots.frictionZones.length > 0) {
    summary += `\n\nBlind spot alerts: ${blindSpots.frictionZones.join(", ")}. `;
  }

  return summary;
}

export function computeFullResults(
  responses: ResponseData[],
  questions: QuestionData[]
): FullAssessmentResult {
  const dimensionScores = getDimensionScores(responses, questions);
  const scores: Record<string, number> = {};

  for (const [dim, vals] of Object.entries(dimensionScores)) {
    const avg = average(vals);
    scores[dim] = normalize(avg, 1, 5);
  }

  const archetype = computeArchetype(scores);
  const riskMap = computeRiskMap(scores);
  const careerAlignment = computeCareerAlignment(scores);
  const founderReadiness = computeFounderReadiness(scores);
  const blindSpotHeatmap = computeBlindSpots(scores);
  const skillStrategy = computeSkillStrategy(scores);
  const validityReport = generateValidityReport(responses, questions as any);

  const executiveSummary = generateExecutiveSummary(
    archetype,
    riskMap,
    careerAlignment,
    founderReadiness,
    blindSpotHeatmap
  );

  const topPath = careerAlignment.paths[0];
  const warnings: string[] = [];

  if (riskMap.mismatchAlert) {
    warnings.push(
      "Risk mismatch detected — your appetite exceeds your capacity or vice versa. This creates structural vulnerability."
    );
  }
  if (blindSpotHeatmap.frictionZones.length > 2) {
    warnings.push(
      `Multiple blind spots active (${blindSpotHeatmap.frictionZones.join(", ")}). Seek external feedback before major decisions.`
    );
  }
  if (founderReadiness.viabilityProbability < 40) {
    warnings.push(
      "Founder viability is below threshold. Consider building as an IC or co-founder before solo founding."
    );
  }

  for (const rejected of careerAlignment.rejectedTwo) {
    warnings.push(
      `Pursuing ${rejected.name} carries high misalignment risk: ${rejected.reason}`
    );
  }

  const recommendations: string[] = [];
  recommendations.push(
    `Double down on ${topPath.name} as your primary path for the next 12 months.`
  );
  if (archetype.primary === "The Architect" || archetype.primary === "The Analyst") {
    recommendations.push(
      "Invest in communication and visibility skills to avoid being overlooked despite deep competence."
    );
  }
  if (founderReadiness.indices.operatorDiscipline < 50) {
    recommendations.push(
      "Build operational discipline through structured project management practice."
    );
  }
  if (riskMap.riskAppetite > riskMap.riskCapacity) {
    recommendations.push(
      "Build financial reserves before taking your next major risk to close the capacity gap."
    );
  }
  recommendations.push(
    "Schedule a re-assessment in 6-12 months to track drift and recalibrate."
  );

  return {
    executiveSummary,
    archetype,
    riskMap,
    careerAlignment,
    founderReadiness,
    blindSpotHeatmap: blindSpotHeatmap,
    skillStrategy,
    validityReport,
    recommendations: {
      next12Months: recommendations,
      warnings,
    },
  };
}
