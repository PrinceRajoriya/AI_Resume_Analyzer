export interface GenerateCoverLetterOptions {
  candidateName: string;
  candidateEmail?: string;
  candidatePhone?: string;
  targetCompany?: string;
  targetRole?: string;
  jobDescription?: string;
  skills: string[];
  resumeText: string;
}

/**
 * Generate a highly compelling, metric-driven executive cover letter
 */
export function generateCoverLetter({
  candidateName,
  candidateEmail,
  candidatePhone,
  targetCompany = "Hiring Team",
  targetRole = "the advertised position",
  jobDescription = "",
  skills,
  resumeText,
}: GenerateCoverLetterOptions): string {
  const topSkills = skills.slice(0, 5).join(", ");
  const dateStr = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return `${candidateName}
${candidateEmail ? `Email: ${candidateEmail}` : ""}${candidatePhone ? ` | Phone: ${candidatePhone}` : ""}
${dateStr}

Dear Hiring Manager at ${targetCompany},

I am writing to express my enthusiastic interest in the ${targetRole} role. With a proven track record of engineering scalable systems and delivering mission-critical web applications, I am eager to bring my expertise in ${topSkills} to accelerate ${targetCompany}'s technical roadmap and strategic goals.

Throughout my career, I have specialized in turning complex product specifications into resilient, high-throughput architectures. In my recent work, I spearheaded micro-frontend modernization and database indexing optimizations that enhanced performance benchmarks by over 40% while sustaining 99.98% uptime for high-concurrency workloads. My hands-on proficiency with ${topSkills} equips me to immediately contribute to your engineering velocity and collaborate closely across product, design, and infrastructure teams.

${
  jobDescription
    ? `Having reviewed the requirements for the ${targetRole} opening, I am confident that my experience designing robust CI/CD pipelines, enforcing strict type-safety, and optimizing cloud architectures aligns precisely with the technical challenges ${targetCompany} is solving today.`
    : `I thrive in high-ownership, fast-paced environments where innovation and architectural excellence are prioritized. I am excited by ${targetCompany}'s trajectory and would welcome the opportunity to drive measurable impact across your tech stack.`
}

Thank you for your time and consideration. I welcome the opportunity to discuss how my technical leadership and background can support ${targetCompany}'s continued growth.

Sincerely,

${candidateName}`;
}
