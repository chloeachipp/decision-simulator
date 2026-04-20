import { createId } from "@/lib/utils";
import type { Criterion, DecisionOption, Scenario } from "@/lib/signal/types";

const BASE_CRITERIA: Criterion[] = [
  {
    id: "speed-to-market",
    name: "Time to first market signal",
    description: "How quickly the team can ship a believable offer and start seeing real adoption signal.",
    weight: 8,
    hardConstraint: false,
    minThreshold: null,
  },
  {
    id: "cost-efficiency",
    name: "Budget discipline",
    description: "How much commercial traction the team can create without overspending the launch window.",
    weight: 7,
    hardConstraint: false,
    minThreshold: null,
  },
  {
    id: "delivery-risk",
    name: "Execution reliability",
    description: "Confidence that launch quality, readiness, and coordination hold together under schedule pressure.",
    weight: 9,
    hardConstraint: true,
    minThreshold: 6,
  },
  {
    id: "user-impact",
    name: "Customer value clarity",
    description: "How compelling, polished, and easy to understand the launch experience feels to customers.",
    weight: 10,
    hardConstraint: false,
    minThreshold: null,
  },
  {
    id: "stakeholder-confidence",
    name: "Leadership confidence",
    description: "How credible and supportable the plan feels across product, go-to-market, support, and leadership.",
    weight: 8,
    hardConstraint: true,
    minThreshold: 6,
  },
  {
    id: "operational-complexity",
    name: "Operating load",
    description: "How much coordination, support readiness, and launch overhead the organisation has to absorb.",
    weight: 6,
    hardConstraint: false,
    minThreshold: null,
  },
];

const BASE_OPTIONS: DecisionOption[] = [
  {
    id: "fast-launch",
    name: "Rapid release sprint",
    notes:
      "A compressed launch path built to catch the market moment quickly. It creates fast feedback, but quality assurance and executive confidence are stretched thin.",
    scores: {
      "speed-to-market": 10,
      "cost-efficiency": 8,
      "delivery-risk": 4,
      "user-impact": 6,
      "stakeholder-confidence": 5,
      "operational-complexity": 6,
    },
  },
  {
    id: "balanced-rollout",
    name: "Sequenced market rollout",
    notes:
      "A deliberate launch sequence with enough pacing for readiness, enough speed for momentum, and a strong story for internal teams to support.",
    scores: {
      "speed-to-market": 8,
      "cost-efficiency": 7,
      "delivery-risk": 8,
      "user-impact": 8,
      "stakeholder-confidence": 9,
      "operational-complexity": 8,
    },
  },
  {
    id: "premium-high-touch-launch",
    name: "Concierge flagship launch",
    notes:
      "A high-touch launch designed to feel unmistakably premium. Customer clarity is strongest here, but the programme is slower, more expensive, and operationally heavy.",
    scores: {
      "speed-to-market": 4,
      "cost-efficiency": 3,
      "delivery-risk": 7,
      "user-impact": 10,
      "stakeholder-confidence": 8,
      "operational-complexity": 4,
    },
  },
  {
    id: "experimental-phased-beta",
    name: "Partner beta ring",
    notes:
      "A staged launch with a partner cohort first. It reduces exposure and creates sharper learning loops, though the external story lands more softly in the short term.",
    scores: {
      "speed-to-market": 6,
      "cost-efficiency": 6,
      "delivery-risk": 7,
      "user-impact": 7,
      "stakeholder-confidence": 6,
      "operational-complexity": 7,
    },
  },
];

function cloneCriteria(criteria = BASE_CRITERIA) {
  return criteria.map((criterion) => ({ ...criterion }));
}

function cloneOptions(options = BASE_OPTIONS) {
  return options.map((option) => ({
    ...option,
    scores: { ...option.scores },
  }));
}

function createScenario(overrides: Partial<Scenario>): Scenario {
  return {
    id: createId("scenario"),
    name: "Launch studio baseline",
    decision: "Choose the strongest launch strategy for the new product line",
    description:
      "A strategy frame for deciding how aggressively to launch the new product line without losing message clarity, execution trust, or operating control.",
    criteria: cloneCriteria(),
    options: cloneOptions(),
    lastUpdated: new Date().toISOString(),
    ...overrides,
  };
}

export function createDefaultScenarios(): Scenario[] {
  const baseline = createScenario({
    name: "Launch studio baseline",
  });

  const efficiency = createScenario({
    name: "Lean commercial push",
    description:
      "A leaner scenario for a quarter where the team needs market proof fast and budget discipline matters as much as polish.",
  });
  efficiency.criteria = efficiency.criteria.map((criterion) => {
    if (criterion.id === "speed-to-market") return { ...criterion, weight: 10 };
    if (criterion.id === "cost-efficiency") return { ...criterion, weight: 9 };
    if (criterion.id === "user-impact") return { ...criterion, weight: 7 };
    return criterion;
  });

  const trust = createScenario({
    name: "Board-ready launch case",
    description:
      "A more conservative scenario for launches that need a cleaner executive narrative, stronger readiness proof, and fewer operational surprises.",
  });
  trust.criteria = trust.criteria.map((criterion) => {
    if (criterion.id === "delivery-risk") return { ...criterion, weight: 10, minThreshold: 7 };
    if (criterion.id === "stakeholder-confidence") return { ...criterion, weight: 10, minThreshold: 7 };
    if (criterion.id === "speed-to-market") return { ...criterion, weight: 7 };
    return criterion;
  });

  return [baseline, efficiency, trust];
}

export function createBlankCriterion(index: number): Criterion {
  return {
    id: createId("criterion"),
    name: `Decision lens ${index}`,
    description: "Describe the strategic lens this launch choice should be measured against.",
    weight: 5,
    hardConstraint: false,
    minThreshold: null,
  };
}

export function createBlankOption(criteria: Criterion[], index: number): DecisionOption {
  return {
    id: createId("option"),
    name: `Option ${index}`,
    notes: "Add the core tradeoff, operating assumptions, and where this path may win or break.",
    scores: Object.fromEntries(criteria.map((criterion) => [criterion.id, 5])),
  };
}

export function cloneScenario(source: Scenario, name?: string): Scenario {
  return {
    ...source,
    id: createId("scenario"),
    name: name ?? `${source.name} copy`,
    criteria: source.criteria.map((criterion) => ({ ...criterion })),
    options: source.options.map((option) => ({
      ...option,
      scores: { ...option.scores },
    })),
    lastUpdated: new Date().toISOString(),
  };
}
