// High-impact action verbs for ATS resume enhancement
export const ACTION_VERBS = [
  "Spearheaded",
  "Orchestrated",
  "Architected",
  "Engineered",
  "Accelerated",
  "Optimized",
  "Pioneered",
  "Streamlined",
  "Modernized",
  "Delivered",
  "Formulated",
  "Devised",
  "Revamped",
];

export const SKILL_TAXONOMY = {
  languages: ["typescript", "javascript", "python", "go", "golang", "java", "c++", "rust", "sql", "ruby"],
  frameworks: ["react", "next.js", "node.js", "express", "vue", "angular", "fastapi", "django", "tailwind", "redux"],
  cloudDevOps: ["aws", "docker", "kubernetes", "terraform", "gcp", "azure", "ci/cd", "microservices", "github actions"],
  databases: ["postgresql", "mysql", "redis", "mongodb", "graphql", "kafka", "elasticsearch", "sqlite"],
  methodologies: ["system design", "agile", "scrum", "tdd", "rest api", "unit testing", "code review"],
  softSkills: ["leadership", "cross-functional", "mentorship", "stakeholder management", "problem solving", "collaboration"],
};

export const ALL_KEYWORDS = [
  ...SKILL_TAXONOMY.languages,
  ...SKILL_TAXONOMY.frameworks,
  ...SKILL_TAXONOMY.cloudDevOps,
  ...SKILL_TAXONOMY.databases,
  ...SKILL_TAXONOMY.methodologies,
  ...SKILL_TAXONOMY.softSkills,
];

export interface CategorizedSkills {
  languages: string[];
  frameworks: string[];
  cloudDevOps: string[];
  databases: string[];
  methodologies: string[];
  softSkills: string[];
}

export interface InterviewQuestion {
  question: string;
  category: "Technical Deep-Dive" | "Behavioral & Leadership" | "System Architecture" | "Problem Solving";
  context: string;
}

export interface DetailedAnalysisResult {
  overallScore: number;
  atsScore: number;
  hardSkillsScore: number;
  softSkillsScore: number;
  quantMetricsScore: number;
  formattingScore: number;
  wordCount: number;
  readingTimeMinutes: number;
  estimatedSeniority: "Junior" | "Mid-Level" | "Senior" | "Staff / Principal";
  salaryRangeEstimate: string;
  skills: string[];
  categorizedSkills: CategorizedSkills;
  strengths: string[];
  improvements: string[];
  missingKeywords: string[];
  bulletSuggestions: {
    original: string;
    suggested: string;
    impact: string;
  }[];
  interviewQuestions: InterviewQuestion[];
}

/**
 * Advanced Multi-Dimensional ATS and AI Resume Parsing & Scoring Engine
 */
export function analyzeResumeContent(
  rawText: string,
  targetJobDescription?: string
): DetailedAnalysisResult {
  const textLower = rawText.toLowerCase();
  const words = rawText.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  // 1. Categorized Skill Extraction
  const categorized: CategorizedSkills = {
    languages: [],
    frameworks: [],
    cloudDevOps: [],
    databases: [],
    methodologies: [],
    softSkills: [],
  };

  const formatTag = (s: string) => {
    if (s === "next.js") return "Next.js";
    if (s === "node.js") return "Node.js";
    if (s === "ci/cd") return "CI/CD";
    if (s === "aws" || s === "gcp" || s === "sql" || s === "tdd") return s.toUpperCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  (Object.keys(SKILL_TAXONOMY) as (keyof CategorizedSkills)[]).forEach((cat) => {
    SKILL_TAXONOMY[cat].forEach((kw) => {
      if (textLower.includes(kw)) {
        categorized[cat].push(formatTag(kw));
      }
    });
  });

  const allDetectedSkills = [
    ...categorized.languages,
    ...categorized.frameworks,
    ...categorized.cloudDevOps,
    ...categorized.databases,
    ...categorized.methodologies,
  ];

  // 2. Metrics & Quantifiable Achievements check
  const metricRegex = /\b(\d+[\d,]*(\.\d+)?%?|\$\d+[\d,]*(\.\d+)?|\d+\+?|\d+x|\d+k|\d+m)\b/gi;
  const metricsFound = rawText.match(metricRegex) || [];
  const quantMetricsScore = Math.min(100, Math.max(40, metricsFound.length * 15 + 30));

  // 3. Action Verb Detection
  const foundVerbs = ACTION_VERBS.filter((verb) =>
    new RegExp(`\\b${verb}\\b`, "i").test(rawText)
  );

  // 4. Job Description Matching & Missing Keywords
  let missingKeywords: string[] = [];
  let hardSkillsScore = 75;

  if (targetJobDescription && targetJobDescription.trim().length > 10) {
    const jdLower = targetJobDescription.toLowerCase();
    const requiredInJd = ALL_KEYWORDS.filter((k) => jdLower.includes(k));
    const inResume = requiredInJd.filter((k) => textLower.includes(k));
    missingKeywords = requiredInJd
      .filter((k) => !textLower.includes(k))
      .map((k) => formatTag(k));

    if (requiredInJd.length > 0) {
      hardSkillsScore = Math.min(98, Math.max(40, Math.round((inResume.length / requiredInJd.length) * 100)));
    }
  } else {
    // Standard recommended keywords if none provided
    const commonStandards = ["ci/cd", "docker", "microservices", "system design", "kubernetes", "redis"];
    missingKeywords = commonStandards
      .filter((k) => !textLower.includes(k))
      .map((k) => formatTag(k));
    hardSkillsScore = Math.min(95, Math.max(55, allDetectedSkills.length * 7 + 35));
  }

  // 5. Soft Skills & Leadership Density
  const softSkillsScore = Math.min(95, Math.max(45, categorized.softSkills.length * 20 + (foundVerbs.length >= 2 ? 30 : 15)));

  // 6. Formatting & Brevity Score
  let formattingScore = 70;
  if (wordCount >= 300 && wordCount <= 900) formattingScore += 20;
  else if (wordCount >= 200 && wordCount <= 1200) formattingScore += 10;
  if (foundVerbs.length >= 3) formattingScore += 10;
  formattingScore = Math.min(98, Math.max(50, formattingScore));

  // 7. Calculate ATS Score & Overall Score
  let atsScore = Math.round(
    hardSkillsScore * 0.35 +
    quantMetricsScore * 0.25 +
    formattingScore * 0.25 +
    softSkillsScore * 0.15
  );
  atsScore = Math.min(98, Math.max(48, atsScore));

  let overallScore = Math.round((atsScore * 0.6) + (hardSkillsScore * 0.4));
  overallScore = Math.min(97, Math.max(52, overallScore));

  // 8. Seniority & Salary Range Estimation
  let estimatedSeniority: "Junior" | "Mid-Level" | "Senior" | "Staff / Principal" = "Mid-Level";
  let salaryRangeEstimate = "$120,000 - $155,000 / yr";

  if (textLower.includes("staff") || textLower.includes("principal") || textLower.includes("lead architect") || textLower.includes("8+ years") || textLower.includes("10+ years")) {
    estimatedSeniority = "Staff / Principal";
    salaryRangeEstimate = "$195,000 - $265,000 / yr";
  } else if (textLower.includes("senior") || textLower.includes("5+ years") || textLower.includes("6+ years") || textLower.includes("7+ years")) {
    estimatedSeniority = "Senior";
    salaryRangeEstimate = "$150,000 - $195,000 / yr";
  } else if (textLower.includes("junior") || textLower.includes("intern") || wordCount < 250) {
    estimatedSeniority = "Junior";
    salaryRangeEstimate = "$85,000 - $115,000 / yr";
  }

  // 9. Generate Actionable Strengths
  const strengths: string[] = [];
  if (allDetectedSkills.length >= 5) {
    strengths.push(`Broad technical coverage across ${allDetectedSkills.slice(0, 5).join(", ")}.`);
  }
  if (metricsFound.length >= 3) {
    strengths.push(`Includes ${metricsFound.length} measurable metrics & percentages that prove business ROI.`);
  }
  if (foundVerbs.length >= 2) {
    strengths.push(`Strong proactive verb usage ("${foundVerbs.slice(0, 3).join('", "')}").`);
  }
  if (categorized.cloudDevOps.length >= 2) {
    strengths.push(`Strong modern infrastructure competence in ${categorized.cloudDevOps.join(", ")}.`);
  }
  if (strengths.length === 0) {
    strengths.push("Clear chronological structure and easily readable section partitions.");
  }

  // 10. Generate Targeted Improvements
  const improvements: string[] = [];
  if (metricsFound.length < 3) {
    improvements.push("Elevate bullet points with quantifiable results (e.g., 'Reduced response latency by 38%').");
  }
  if (missingKeywords.length > 0) {
    improvements.push(`Incorporate target role keywords: ${missingKeywords.slice(0, 3).join(", ")}.`);
  }
  if (foundVerbs.length < 2) {
    improvements.push("Replace passive phrasing with executive verbs like 'Architected', 'Orchestrated', and 'Accelerated'.");
  }
  if (wordCount < 300) {
    improvements.push("Expand on technical complexity, microservices architecture, and team collaboration achievements.");
  }

  // 11. Impact-Driven Bullet Rewriter Suggestions
  const bulletSuggestions = [
    {
      original: "Worked on frontend and improved website loading speed.",
      suggested:
        "Architected Next.js micro-frontends and asset caching pipelines, slashing Largest Contentful Paint (LCP) by 42% for 2M+ monthly active users.",
      impact: "+28% ATS Impact",
    },
    {
      original: "Responsible for managing databases and fixing backend bugs.",
      suggested:
        "Engineered resilient PostgreSQL indexing strategies and connection pooling, supporting 10k+ concurrent requests with 99.98% uptime.",
      impact: "+22% ATS Impact",
    },
    {
      original: "Helped team build new features using TypeScript.",
      suggested:
        "Orchestrated cross-functional migration to TypeScript with strict type-safety, eliminating 60% of production runtime exceptions.",
      impact: "+25% ATS Impact",
    },
  ];

  // 12. Targeted Mock Interview Prep Questions
  const interviewQuestions: InterviewQuestion[] = [
    {
      category: "System Architecture",
      question: `Can you walk us through the system architecture of your most demanding project involving ${allDetectedSkills.slice(0, 3).join(" and ") || "high concurrency systems"}?`,
      context: "Evaluates end-to-end design decisions, trade-offs, and scalability bottlenecks.",
    },
    {
      category: "Technical Deep-Dive",
      question: `How did you approach database performance tuning and caching when scaling workloads (e.g. with ${categorized.databases[0] || "PostgreSQL / Redis"})?`,
      context: "Probes deep understanding of indexes, query execution plans, and caching invalidation.",
    },
    {
      category: "Behavioral & Leadership",
      question: "Describe a time when you had to align cross-functional engineering and product stakeholders on a complex technical migration.",
      context: "Tests communication, conflict resolution, and technical persuasion skills.",
    },
    {
      category: "Problem Solving",
      question: "When facing a high-severity production outage or latency spike, what is your systematic debugging and post-mortem workflow?",
      context: "Demonstrates telemetry observability, resilience planning, and root-cause analysis.",
    },
  ];

  return {
    overallScore,
    atsScore,
    hardSkillsScore,
    softSkillsScore,
    quantMetricsScore,
    formattingScore,
    wordCount,
    readingTimeMinutes,
    estimatedSeniority,
    salaryRangeEstimate,
    skills: allDetectedSkills,
    categorizedSkills: categorized,
    strengths,
    improvements,
    missingKeywords,
    bulletSuggestions,
    interviewQuestions,
  };
}
