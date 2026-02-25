import { PrismaClient, QuestionType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

interface QuestionSeed {
  type: QuestionType;
  text: string;
  description?: string;
  order: number;
  isRequired?: boolean;
  isAttentionCheck?: boolean;
  expectedAnswer?: string;
  contradictsWith?: string;
  scoringConfig: Record<string, any>;
  options?: {
    text: string;
    value: string;
    weight: number;
    order: number;
  }[];
}

async function main() {
  console.log("Seeding database...");

  // Create default org
  const org = await prisma.organization.upsert({
    where: { id: "default-org" },
    update: {},
    create: { id: "default-org", name: "PersonOS" },
  });

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@person-os.dev" },
    update: {},
    create: {
      email: "admin@person-os.dev",
      name: "Admin",
      passwordHash: adminPassword,
      role: "ADMIN",
      orgId: org.id,
    },
  });

  // Create demo user
  const userPassword = await bcrypt.hash("user123!", 12);
  await prisma.user.upsert({
    where: { email: "user@person-os.dev" },
    update: {},
    create: {
      email: "user@person-os.dev",
      name: "Demo User",
      passwordHash: userPassword,
      role: "USER",
      orgId: org.id,
    },
  });

  // Delete existing assessment data for clean re-seed
  await prisma.assessmentVersion.deleteMany({
    where: { version: "1.0" },
  });

  // Create Assessment Version 1.0
  const assessment = await prisma.assessmentVersion.create({
    data: {
      version: "1.0",
      title: "Professional & Personality Diagnostic",
      description:
        "A comprehensive, multi-layered professional diagnostic framework measuring career direction, risk profile, leadership bias, founder readiness, and blind spots. Designed for elite-level decision making.",
      estimatedMinutes: 45,
      isActive: true,
    },
  });

  // ──────────────── TIER 1: CORE MOTIVE MAPPING ────────────────
  const tier1 = await prisma.tier.create({
    data: {
      assessmentVersionId: assessment.id,
      number: 1,
      title: "Core Motive Mapping",
      description:
        "Measures mastery vs power vs wealth vs prestige motive, security vs autonomy, status vs impact, depth vs breadth, builder vs strategist vs analyst bias.",
      order: 1,
    },
  });

  const tier1Questions: QuestionSeed[] = [
    {
      type: "LIKERT",
      text: "I would rather master one skill to world-class level than be competent at ten.",
      order: 1,
      scoringConfig: { dimension: "depth" },
    },
    {
      type: "LIKERT",
      text: "I find myself drawn to problems others consider too hard or impractical.",
      order: 2,
      scoringConfig: { dimension: "mastery" },
    },
    {
      type: "LIKERT",
      text: "Having influence over organizational strategy matters more to me than personal technical mastery.",
      order: 3,
      scoringConfig: { dimension: "power" },
    },
    {
      type: "LIKERT",
      text: "I closely track my net worth and consider it an important metric of progress.",
      order: 4,
      scoringConfig: { dimension: "wealth" },
    },
    {
      type: "LIKERT",
      text: "Recognition from peers in my field matters more to me than recognition from a wider audience.",
      order: 5,
      scoringConfig: { dimension: "prestige" },
    },
    {
      type: "LIKERT",
      text: "I would accept a 40% pay cut for full autonomy over my work and schedule.",
      order: 6,
      scoringConfig: { dimension: "autonomy" },
    },
    {
      type: "LIKERT",
      text: "A predictable salary with steady growth is preferable to volatile high upside.",
      order: 7,
      scoringConfig: { dimension: "security" },
    },
    {
      type: "LIKERT",
      text: "I care more about solving important problems than getting credit for solving them.",
      order: 8,
      scoringConfig: { dimension: "impact" },
    },
    {
      type: "LIKERT",
      text: "Having an impressive title and employer name on my resume is important to me.",
      order: 9,
      scoringConfig: { dimension: "status" },
    },
    {
      type: "LIKERT",
      text: "I regularly explore areas outside my core expertise out of genuine curiosity.",
      order: 10,
      scoringConfig: { dimension: "breadth" },
    },
    {
      type: "TRADE_OFF",
      text: "Which would you choose?",
      order: 11,
      scoringConfig: { dimension: "builder" },
      options: [
        {
          text: "Build a product from scratch that 1,000 people love",
          value: "builder",
          weight: 5,
          order: 0,
        },
        {
          text: "Develop a strategy that 100,000 people benefit from indirectly",
          value: "strategist",
          weight: 5,
          order: 1,
        },
      ],
    },
    {
      type: "TRADE_OFF",
      text: "Which scenario appeals to you more?",
      order: 12,
      scoringConfig: { dimension: "autonomy" },
      options: [
        {
          text: "Lead a $10M project at a top-tier company with full resources but limited autonomy",
          value: "security_power",
          weight: 2,
          order: 0,
        },
        {
          text: "Bootstrap your own startup with full control but limited resources and no salary for 18 months",
          value: "autonomy_risk",
          weight: 5,
          order: 1,
        },
      ],
    },
    {
      type: "TRADE_OFF",
      text: "You can only optimize for one. Which do you pick?",
      order: 13,
      scoringConfig: { dimension: "mastery" },
      options: [
        {
          text: "Become the world's best at one specific technical domain",
          value: "depth_mastery",
          weight: 5,
          order: 0,
        },
        {
          text: "Build a large network of influential people across industries",
          value: "breadth_power",
          weight: 2,
          order: 1,
        },
      ],
    },
    {
      type: "MC_SINGLE",
      text: "When you imagine yourself at age 40, which scenario feels most right?",
      order: 14,
      scoringConfig: { dimension: "builder", dimensions: ["power", "mastery", "wealth", "autonomy"] },
      options: [
        { text: "Leading a large engineering org at a major company", value: "corporate_leader", weight: 4, order: 0 },
        { text: "Running my own company with 50+ employees", value: "founder", weight: 5, order: 1 },
        { text: "Being a world-renowned researcher or expert", value: "researcher", weight: 3, order: 2 },
        { text: "Managing a portfolio of investments and advising startups", value: "investor", weight: 4, order: 3 },
        { text: "Working independently on problems I choose, consulting for top firms", value: "independent", weight: 4, order: 4 },
      ],
    },
    {
      type: "RANKING",
      text: "Rank these from most to least important to you personally:",
      order: 15,
      scoringConfig: {
        dimension: "motive_hierarchy",
        dimensions: ["mastery", "power", "wealth", "prestige", "autonomy"],
        weights: { mastery: 1, power: 1, wealth: 1, prestige: 1, autonomy: 1 },
      },
      options: [
        { text: "Technical mastery", value: "mastery", weight: 5, order: 0 },
        { text: "Organizational power", value: "power", weight: 4, order: 1 },
        { text: "Financial wealth", value: "wealth", weight: 3, order: 2 },
        { text: "Professional prestige", value: "prestige", weight: 2, order: 3 },
        { text: "Personal autonomy", value: "autonomy", weight: 1, order: 4 },
      ],
    },
    {
      type: "LIKERT",
      text: "I would describe myself as more of an analyst who likes to study problems than a builder who likes to ship solutions.",
      order: 16,
      scoringConfig: { dimension: "analyst" },
    },
    {
      type: "LIKERT",
      text: "I find it energizing to set strategic direction for a team, even if I do less hands-on work.",
      order: 17,
      scoringConfig: { dimension: "strategist" },
    },
    {
      type: "MC_SINGLE",
      text: "What primarily drives you to work hard?",
      order: 18,
      scoringConfig: { dimension: "mastery" },
      options: [
        { text: "The intrinsic challenge of the problem", value: "intrinsic", weight: 5, order: 0 },
        { text: "Financial rewards and security", value: "financial", weight: 3, order: 1 },
        { text: "Recognition and respect from others", value: "recognition", weight: 2, order: 2 },
        { text: "The impact my work has on others", value: "impact_drive", weight: 4, order: 3 },
        { text: "Building something that lasts", value: "legacy", weight: 4, order: 4 },
      ],
    },
    // Attention check embedded in Tier 1
    {
      type: "LIKERT",
      text: "Please select 'Strongly Agree' (5) for this question to verify you are paying attention.",
      order: 19,
      isAttentionCheck: true,
      expectedAnswer: "5",
      scoringConfig: {},
    },
    {
      type: "LIKERT",
      text: "I often think about how my current decisions compound over 5-10 years.",
      order: 20,
      scoringConfig: { dimension: "systems_thinking" },
    },
  ];

  for (const q of tier1Questions) {
    await prisma.question.create({
      data: {
        tierId: tier1.id,
        type: q.type,
        text: q.text,
        description: q.description,
        order: q.order,
        isRequired: q.isRequired ?? true,
        isAttentionCheck: q.isAttentionCheck ?? false,
        expectedAnswer: q.expectedAnswer,
        scoringConfig: q.scoringConfig,
        options: q.options ? { create: q.options } : undefined,
      },
    });
  }

  // ──────────────── TIER 2: RISK & UNCERTAINTY PROFILE ────────────────
  const tier2 = await prisma.tier.create({
    data: {
      assessmentVersionId: assessment.id,
      number: 2,
      title: "Risk & Uncertainty Profile",
      description:
        "Behavioral scenarios measuring risk capacity, risk appetite, loss aversion, financial stress tolerance, and time-horizon preference.",
      order: 2,
    },
  });

  const tier2Questions: QuestionSeed[] = [
    {
      type: "TRADE_OFF",
      text: "You have two job offers. Which do you take?",
      order: 1,
      scoringConfig: { dimension: "risk_appetite" },
      options: [
        { text: "$200K salary, stable Big Tech role, good WLB", value: "safe", weight: 1, order: 0 },
        { text: "$80K salary + 2% equity at a Series A startup in your domain", value: "risky", weight: 5, order: 1 },
      ],
    },
    {
      type: "TRADE_OFF",
      text: "Which would you choose for the next 5 years?",
      order: 2,
      scoringConfig: { dimension: "risk_appetite" },
      options: [
        { text: "Stable position in a developed country with gradual career growth", value: "stable_country", weight: 1, order: 0 },
        { text: "High-growth role in an emerging market with 3x upside but political/economic risk", value: "volatile_country", weight: 5, order: 1 },
      ],
    },
    {
      type: "LIKERT",
      text: "I can tolerate significant financial stress (reduced income, debt) for 2+ years if I believe in the payoff.",
      order: 3,
      scoringConfig: { dimension: "financial_stress_tolerance" },
    },
    {
      type: "LIKERT",
      text: "Losing money I have invested causes me more distress than the pleasure of gaining the same amount.",
      order: 4,
      scoringConfig: { dimension: "loss_aversion" },
    },
    {
      type: "LIKERT",
      text: "I would rather have $5M guaranteed in 10 years than a 30% chance at $50M.",
      order: 5,
      scoringConfig: { dimension: "loss_aversion" },
    },
    {
      type: "MC_SINGLE",
      text: "What is your preferred investment time horizon?",
      order: 6,
      scoringConfig: { dimension: "time_horizon" },
      options: [
        { text: "Under 1 year — I want fast returns", value: "short", weight: 1, order: 0 },
        { text: "1-3 years — Medium term plays", value: "medium", weight: 3, order: 1 },
        { text: "3-7 years — I can wait for compound growth", value: "long", weight: 4, order: 2 },
        { text: "10+ years — I optimize for maximum long-term value", value: "very_long", weight: 5, order: 3 },
      ],
    },
    {
      type: "TRADE_OFF",
      text: "A friend offers you a spot in their funded startup vs. a research position at a top lab.",
      order: 7,
      scoringConfig: { dimension: "risk_appetite" },
      options: [
        { text: "Join the startup — higher risk, higher potential reward, faster learning", value: "startup", weight: 5, order: 0 },
        { text: "Take the research position — stable, intellectually stimulating, strong credentials", value: "research", weight: 1, order: 1 },
      ],
    },
    {
      type: "LIKERT",
      text: "I am comfortable making decisions with incomplete information.",
      order: 8,
      scoringConfig: { dimension: "uncertainty_comfort" },
    },
    {
      type: "LIKERT",
      text: "The idea of having no safety net (savings, fallback job) makes me deeply anxious.",
      order: 9,
      scoringConfig: { dimension: "financial_stress_tolerance", invertScore: true },
    },
    {
      type: "MC_SINGLE",
      text: "Your current savings could sustain you for how long without income?",
      order: 10,
      scoringConfig: { dimension: "financial_stress_tolerance" },
      options: [
        { text: "Less than 3 months", value: "very_low", weight: 1, order: 0 },
        { text: "3-6 months", value: "low", weight: 2, order: 1 },
        { text: "6-12 months", value: "moderate", weight: 3, order: 2 },
        { text: "1-2 years", value: "high", weight: 4, order: 3 },
        { text: "2+ years", value: "very_high", weight: 5, order: 4 },
      ],
    },
  ];

  for (const q of tier2Questions) {
    await prisma.question.create({
      data: {
        tierId: tier2.id,
        type: q.type,
        text: q.text,
        description: q.description,
        order: q.order,
        isRequired: q.isRequired ?? true,
        isAttentionCheck: q.isAttentionCheck ?? false,
        expectedAnswer: q.expectedAnswer,
        scoringConfig: q.scoringConfig,
        options: q.options ? { create: q.options } : undefined,
      },
    });
  }

  // ──────────────── TIER 3: SKILL COMPOUNDING STRATEGY ────────────────
  const tier3 = await prisma.tier.create({
    data: {
      assessmentVersionId: assessment.id,
      number: 3,
      title: "Skill Compounding Strategy",
      description:
        "Detects long-term skill stacking vision, preference for technical depth vs market leverage, ownership vs employability, and appetite for hard unsolved problems.",
      order: 3,
    },
  });

  const tier3Questions: QuestionSeed[] = [
    {
      type: "OPEN_ENDED",
      text: "Design your ideal 10-year professional trajectory. Be specific about milestones, skills acquired, and career transitions.",
      description: "There is no right answer. Write what genuinely reflects your ambition and planning depth.",
      order: 1,
      scoringConfig: { dimension: "skill_vision" },
    },
    {
      type: "OPEN_ENDED",
      text: "If you could only optimize for 2 variables in your career over the next decade, what would they be and why?",
      description: "Think about what truly matters to you, not what sounds impressive.",
      order: 2,
      scoringConfig: { dimension: "strategic_clarity" },
    },
    {
      type: "LIKERT",
      text: "I have a clear mental model of how my skills today connect to where I want to be in 5 years.",
      order: 3,
      scoringConfig: { dimension: "skill_vision" },
    },
    {
      type: "TRADE_OFF",
      text: "Which skill investment path would you choose?",
      order: 4,
      scoringConfig: { dimension: "depth" },
      options: [
        { text: "Go extremely deep in ML/AI — become a top 1% technical expert", value: "technical_depth", weight: 5, order: 0 },
        { text: "Combine AI with business/sales skills — become uniquely positioned at the intersection", value: "market_leverage", weight: 3, order: 1 },
      ],
    },
    {
      type: "LIKERT",
      text: "I would rather own a small thing entirely than be a key contributor to a large thing.",
      order: 5,
      scoringConfig: { dimension: "ownership" },
    },
    {
      type: "LIKERT",
      text: "I actively seek out problems that have no known solution or established approach.",
      order: 6,
      scoringConfig: { dimension: "hard_problems" },
    },
    {
      type: "MC_SINGLE",
      text: "Which best describes your learning strategy?",
      order: 7,
      scoringConfig: { dimension: "skill_vision" },
      options: [
        { text: "I follow a deliberate multi-year skill stacking plan", value: "deliberate", weight: 5, order: 0 },
        { text: "I learn what's needed for my current role and explore opportunistically", value: "opportunistic", weight: 3, order: 1 },
        { text: "I learn whatever interests me without a structured plan", value: "curiosity", weight: 2, order: 2 },
        { text: "I focus purely on what the market demands right now", value: "market_driven", weight: 2, order: 3 },
      ],
    },
    {
      type: "LIKERT",
      text: "I regularly assess whether my current trajectory maximizes my long-term leverage.",
      order: 8,
      scoringConfig: { dimension: "strategic_clarity" },
    },
  ];

  for (const q of tier3Questions) {
    await prisma.question.create({
      data: {
        tierId: tier3.id,
        type: q.type,
        text: q.text,
        description: q.description,
        order: q.order,
        isRequired: q.isRequired ?? true,
        isAttentionCheck: q.isAttentionCheck ?? false,
        expectedAnswer: q.expectedAnswer,
        scoringConfig: q.scoringConfig,
        options: q.options ? { create: q.options } : undefined,
      },
    });
  }

  // ──────────────── TIER 4: FOUNDER & OPERATOR INDEX ────────────────
  const tier4 = await prisma.tier.create({
    data: {
      assessmentVersionId: assessment.id,
      number: 4,
      title: "Founder & Operator Index",
      description:
        "Founder readiness, operator discipline, strategic patience, ego interference, decision velocity. Case-based simulations and ethical dilemmas.",
      order: 4,
    },
  });

  const tier4Questions: QuestionSeed[] = [
    {
      type: "MC_SINGLE",
      text: "Your startup is running out of money in 4 months. You have a pivot idea that excites you but no validation. What do you do?",
      order: 1,
      scoringConfig: { dimension: "founder_readiness" },
      options: [
        { text: "Pivot immediately — trust your instinct and move fast", value: "gut_pivot", weight: 3, order: 0 },
        { text: "Run quick validation (2 weeks), then decide", value: "validated_pivot", weight: 5, order: 1 },
        { text: "Double down on current approach — pivoting wastes the work done so far", value: "sunk_cost", weight: 1, order: 2 },
        { text: "Seek co-founder or advisor counsel before deciding", value: "seek_counsel", weight: 4, order: 3 },
      ],
    },
    {
      type: "LIKERT",
      text: "I can maintain high execution quality on tasks I find tedious but necessary.",
      order: 2,
      scoringConfig: { dimension: "operator_discipline" },
    },
    {
      type: "LIKERT",
      text: "I can wait 3+ years for a strategy to pay off without losing motivation or changing course.",
      order: 3,
      scoringConfig: { dimension: "strategic_patience" },
    },
    {
      type: "LIKERT",
      text: "I find it hard to accept when someone else's idea is better than mine.",
      order: 4,
      scoringConfig: { dimension: "ego_interference" },
    },
    {
      type: "LIKERT",
      text: "I make important decisions quickly once I have sufficient (not perfect) information.",
      order: 5,
      scoringConfig: { dimension: "decision_velocity" },
    },
    {
      type: "MC_SINGLE",
      text: "A key team member wants to leave. They have critical knowledge. You can: offer a 30% raise you can barely afford, let them go gracefully and redistribute work, or pressure them to stay with guilt. What do you do?",
      order: 6,
      scoringConfig: { dimension: "operator_discipline", dimensions: ["ego_interference", "strategic_patience"] },
      options: [
        { text: "Offer the raise — retention is critical right now", value: "retain_cost", weight: 3, order: 0 },
        { text: "Let them go gracefully, document knowledge, redistribute", value: "graceful_exit", weight: 5, order: 1 },
        { text: "Pressure them to stay — we need them too badly", value: "guilt_pressure", weight: 1, order: 2 },
        { text: "Counter-offer but set a knowledge transfer deadline regardless", value: "pragmatic", weight: 4, order: 3 },
      ],
    },
    {
      type: "OPEN_ENDED",
      text: "You discover your co-founder has been inflating metrics to investors. Describe exactly what you would do, step by step.",
      description: "This tests ethical decision-making under pressure. Be honest about what you'd really do.",
      order: 7,
      scoringConfig: { dimension: "founder_readiness" },
    },
    {
      type: "TRADE_OFF",
      text: "Which describes you better?",
      order: 8,
      scoringConfig: { dimension: "decision_velocity" },
      options: [
        { text: "I tend to decide too quickly and sometimes regret it", value: "fast_decider", weight: 4, order: 0 },
        { text: "I tend to over-analyze and decide too slowly", value: "slow_decider", weight: 2, order: 1 },
      ],
    },
    {
      type: "LIKERT",
      text: "I regularly create and follow operational processes (checklists, SOPs, tracking systems).",
      order: 9,
      scoringConfig: { dimension: "operator_discipline" },
    },
    {
      type: "MC_SINGLE",
      text: "You have $100K to allocate across your startup. How do you split it?",
      order: 10,
      scoringConfig: { dimension: "founder_readiness" },
      options: [
        { text: "60% product, 20% hiring, 20% marketing", value: "product_first", weight: 4, order: 0 },
        { text: "40% hiring, 30% product, 30% marketing", value: "team_first", weight: 4, order: 1 },
        { text: "50% marketing, 30% product, 20% hiring", value: "growth_first", weight: 3, order: 2 },
        { text: "80% product, 10% hiring, 10% marketing", value: "all_in_product", weight: 2, order: 3 },
      ],
    },
    // Attention check in Tier 4
    {
      type: "MC_SINGLE",
      text: "This is a quality check. Select 'All of the above' to continue.",
      order: 11,
      isAttentionCheck: true,
      expectedAnswer: "all_above",
      scoringConfig: {},
      options: [
        { text: "Option A", value: "a", weight: 0, order: 0 },
        { text: "Option B", value: "b", weight: 0, order: 1 },
        { text: "Option C", value: "c", weight: 0, order: 2 },
        { text: "All of the above", value: "all_above", weight: 0, order: 3 },
      ],
    },
  ];

  for (const q of tier4Questions) {
    await prisma.question.create({
      data: {
        tierId: tier4.id,
        type: q.type,
        text: q.text,
        description: q.description,
        order: q.order,
        isRequired: q.isRequired ?? true,
        isAttentionCheck: q.isAttentionCheck ?? false,
        expectedAnswer: q.expectedAnswer,
        scoringConfig: q.scoringConfig,
        options: q.options ? { create: q.options } : undefined,
      },
    });
  }

  // ──────────────── TIER 5: DISTORTION & BLIND SPOT DETECTION ────────────────
  const tier5 = await prisma.tier.create({
    data: {
      assessmentVersionId: assessment.id,
      number: 5,
      title: "Distortion & Blind Spot Detection",
      description:
        "Detects overconfidence, prestige addiction, comfort-seeking masked as strategy, avoidance of uncertainty, inflated self-perception, and analysis paralysis. Includes contradiction traps.",
      order: 5,
    },
  });

  const tier5Questions: QuestionSeed[] = [
    {
      type: "LIKERT",
      text: "I am more capable than most people at my experience level.",
      order: 1,
      scoringConfig: { dimension: "inflated_self_perception" },
    },
    {
      type: "LIKERT",
      text: "I rarely make poor decisions under pressure.",
      order: 2,
      scoringConfig: { dimension: "inflated_self_perception" },
    },
    {
      type: "LIKERT",
      text: "I sometimes avoid committing to a path because I'm worried about choosing wrong.",
      order: 3,
      scoringConfig: { dimension: "decision_velocity", invertScore: true },
    },
    // Contradiction pair: this should contradict Q6 in Tier 1 (autonomy question)
    {
      type: "LIKERT",
      text: "I would never take a significant pay cut, regardless of the opportunity.",
      order: 4,
      scoringConfig: { dimension: "security" },
    },
    {
      type: "LIKERT",
      text: "I sometimes stay in my comfort zone and rationalize it as being strategic.",
      order: 5,
      scoringConfig: { dimension: "comfort_seeking", invertScore: true },
    },
    {
      type: "MC_SINGLE",
      text: "Honestly, how often do you seek out and seriously consider negative feedback about yourself?",
      order: 6,
      scoringConfig: { dimension: "ego_interference", invertScore: true },
      options: [
        { text: "Constantly — I actively seek disconfirming evidence about my abilities", value: "constantly", weight: 5, order: 0 },
        { text: "Regularly — I make a point of it", value: "regularly", weight: 4, order: 1 },
        { text: "Sometimes — when it's convenient", value: "sometimes", weight: 3, order: 2 },
        { text: "Rarely — I mostly trust my self-assessment", value: "rarely", weight: 2, order: 3 },
        { text: "Almost never — I know my strengths and weaknesses well enough", value: "never", weight: 1, order: 4 },
      ],
    },
    {
      type: "LIKERT",
      text: "I would choose a prestigious but unfulfilling role over an obscure but highly impactful one.",
      order: 7,
      scoringConfig: { dimension: "prestige" },
    },
    {
      type: "LIKERT",
      text: "I tend to research extensively before starting rather than learning by doing.",
      order: 8,
      scoringConfig: { dimension: "analysis_paralysis" },
    },
    {
      type: "MC_SINGLE",
      text: "Be honest: which failure mode is most likely for you?",
      order: 9,
      scoringConfig: { dimension: "self_awareness" },
      options: [
        { text: "Taking on too much risk without adequate preparation", value: "over_risk", weight: 4, order: 0 },
        { text: "Playing it too safe and missing transformative opportunities", value: "under_risk", weight: 3, order: 1 },
        { text: "Chasing prestige/status over substance", value: "prestige_trap", weight: 2, order: 2 },
        { text: "Analysis paralysis — planning forever, executing never", value: "analysis_paralysis", weight: 2, order: 3 },
        { text: "Overconfidence in my own abilities leading to blind spots", value: "overconfidence", weight: 3, order: 4 },
      ],
    },
    {
      type: "LIKERT",
      text: "When things go wrong, my first instinct is to look at what I did wrong before blaming external factors.",
      order: 10,
      scoringConfig: { dimension: "self_awareness" },
    },
    {
      type: "OPEN_ENDED",
      text: "Describe a time you were confidently wrong about something important. What did you learn about yourself?",
      description: "Depth and honesty matter more than the specific example.",
      order: 11,
      scoringConfig: { dimension: "self_awareness" },
    },
    {
      type: "LIKERT",
      text: "I have clear evidence that my self-assessment of my skills matches how others rate me.",
      order: 12,
      scoringConfig: { dimension: "inflated_self_perception", invertScore: true },
    },
  ];

  for (const q of tier5Questions) {
    await prisma.question.create({
      data: {
        tierId: tier5.id,
        type: q.type,
        text: q.text,
        description: q.description,
        order: q.order,
        isRequired: q.isRequired ?? true,
        isAttentionCheck: q.isAttentionCheck ?? false,
        expectedAnswer: q.expectedAnswer,
        scoringConfig: q.scoringConfig,
        options: q.options ? { create: q.options } : undefined,
      },
    });
  }

  const totalQuestions =
    tier1Questions.length +
    tier2Questions.length +
    tier3Questions.length +
    tier4Questions.length +
    tier5Questions.length;

  console.log(`\nSeed complete!`);
  console.log(`Assessment: ${assessment.title} v${assessment.version}`);
  console.log(`Tiers: 5`);
  console.log(`Total questions: ${totalQuestions}`);
  console.log(`\nAdmin: admin@person-os.dev / admin123!`);
  console.log(`User:  user@person-os.dev / user123!`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
