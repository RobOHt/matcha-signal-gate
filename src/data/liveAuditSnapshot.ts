import type {
  DirectoryCounterCheck,
  LiveChatBenchmarkRow,
  RawJobPosting,
} from "../types";

export const AUDIT_DATE = "2026-12-21";

export const LIVE_NEW_JOB_PAGE1_STATS = {
  totalCards: 85,
  exactDuplicateCards: 11,
  bilingualDuplicateCards: 1,
  totalDuplicateCards: 12,
  duplicateRatePct: 14.1,
  over500Employees: 27,
  over1000Employees: 17,
  brokenFundingStrings: 8,
} as const;

const DIALOG_360_DESC =
  "Lead our global developer and WhatsApp Business API community initiatives across technical partners and builders. Note: this is a 100% remote global role; please disregard the listed countries, which are included only due to system requirements in our ATS.";

const SAMSARA_DESC =
  "Own enterprise select new-business revenue growth across the South East US territory selling Samsara Connected Operations Cloud to fleet, logistics, and industrial leaders. Build executive relationships, manage multi-quarter deals, and collaborate with Solutions Engineering.";

const AIRBNB_EN_DESC =
  "Lead regional partner service delivery teams across the Americas to improve host support quality, SLA adherence, vendor operations, and scalable customer experience workflows across Airbnb partner hubs.";

const AIRBNB_FR_DESC =
  "Diriger les équipes régionales de prestation de services des partenaires dans les Amériques afin d'améliorer la qualité du support aux hôtes, le respect des SLA, les opérations fournisseurs et les processus d'expérience client chez Airbnb.";

const CLEARER_DESC =
  "Architect and ship production multi-agent LLM orchestration systems, tool-calling evaluators, retrieval pipelines, and observability infrastructure in Python and TypeScript for enterprise commerce workflows.";

const RESEND_DESC =
  "Partner directly with engineering and go-to-market founders to source, evaluate, and close world-class builders for Resend's developer email API platform.";

const VEEAM_DESC =
  "Serve as technical pre-sales partner for enterprise backup, disaster recovery, and cloud data protection accounts across hybrid cloud infrastructure.";

const PUSH_OPS_DESC =
  "Build and scale full-stack payroll, scheduling, and workforce management features using React, TypeScript, Node.js, and PostgreSQL for hospitality teams.";

const AWESOME_MOTIVE_DESC =
  "Design, evaluate, and deploy production LLM features, retrieval pipelines, and AI-assisted workflows across Awesome Motive's WordPress and SaaS product suite.";

export const LIVE_AUDIT_JOBS: RawJobPosting[] = [
  // =========================================================================
  // 1. /new-job SURFACE (28 real audited postings)
  // =========================================================================
  {
    id: "91518a10-b917-4f6e-9237-bb41877c8ac6",
    matchaUrl: "https://matcha.fm/new-job/91518a10-b917-4f6e-9237-bb41877c8ac6",
    applyUrl: "https://jobs.workable.com/view/uR7ePRLKk2eRiKieWrcbAC",
    surface: "new-job",
    company: "360dialog GmbH",
    companyBlurb:
      "Official Meta partner offering WhatsApp Business API, managed marketing, hub platform.",
    companyEmployees: 107,
    fundingRaw: null,
    title: "Senior Community Marketing Manager (with Tech Background) | Remote",
    claimedRegions: ["Worldwide"],
    claimedDirectory: "featured",
    salaryRaw: "€60k - €90k",
    employmentType: "CONTRACTOR",
    monthsOfExperience: 48,
    summary:
      "Lead developer and partner community marketing for WhatsApp Business API; remote worldwide contractor role.",
    description: DIALOG_360_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "d2f240de-5c16-4496-be40-de766d1c662a",
    matchaUrl: "https://matcha.fm/new-job/d2f240de-5c16-4496-be40-de766d1c662a",
    applyUrl: "https://jobs.workable.com/view/2FSnMiYnrxWyRRKZZQ6svz",
    surface: "new-job",
    company: "360dialog GmbH",
    companyBlurb:
      "Official Meta partner offering WhatsApp Business API, managed marketing, hub platform.",
    companyEmployees: 107,
    fundingRaw: null,
    title: "Senior Community Marketing Manager (with Tech Background) | Remote",
    claimedRegions: ["Worldwide"],
    claimedDirectory: "featured",
    salaryRaw: "€60k - €90k",
    employmentType: "CONTRACTOR",
    monthsOfExperience: 48,
    summary:
      "Lead developer and partner community marketing for WhatsApp Business API; remote worldwide contractor role.",
    description: DIALOG_360_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "b179d7a6-dded-40a7-bd31-3e12222429d2",
    matchaUrl: "https://matcha.fm/new-job/b179d7a6-dded-40a7-bd31-3e12222429d2",
    surface: "new-job",
    company: "360dialog GmbH",
    companyBlurb:
      "Official Meta partner offering WhatsApp Business API, managed marketing, hub platform.",
    companyEmployees: 107,
    fundingRaw: null,
    title: "Senior Community Marketing Manager (with Tech Background) | Remote",
    claimedRegions: ["Worldwide"],
    claimedDirectory: "featured",
    salaryRaw: "€60k - €90k",
    employmentType: "CONTRACTOR",
    monthsOfExperience: 48,
    summary:
      "Lead developer and partner community marketing for WhatsApp Business API; remote worldwide contractor role.",
    description: DIALOG_360_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "d6381791-5f35-4ebb-bd90-a91ce6b6ae6a",
    matchaUrl: "https://matcha.fm/new-job/d6381791-5f35-4ebb-bd90-a91ce6b6ae6a",
    surface: "new-job",
    company: "360dialog GmbH",
    companyBlurb:
      "Official Meta partner offering WhatsApp Business API, managed marketing, hub platform.",
    companyEmployees: 107,
    fundingRaw: null,
    title: "Senior Community Marketing Manager (with Tech Background) | Remote",
    claimedRegions: ["Worldwide"],
    claimedDirectory: "featured",
    salaryRaw: "€60k - €90k",
    employmentType: "CONTRACTOR",
    monthsOfExperience: 48,
    summary:
      "Lead developer and partner community marketing for WhatsApp Business API; remote worldwide contractor role.",
    description: DIALOG_360_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "41c3cb73-06bd-4429-8e75-873149fbf47f",
    matchaUrl: "https://matcha.fm/new-job/41c3cb73-06bd-4429-8e75-873149fbf47f",
    surface: "new-job",
    company: "360dialog GmbH",
    companyBlurb:
      "Official Meta partner offering WhatsApp Business API, managed marketing, hub platform.",
    companyEmployees: 107,
    fundingRaw: null,
    title: "Senior Community Marketing Manager (with Tech Background) | Remote",
    claimedRegions: ["Worldwide"],
    claimedDirectory: "featured",
    salaryRaw: "€60k - €90k",
    employmentType: "CONTRACTOR",
    monthsOfExperience: 48,
    summary:
      "Lead developer and partner community marketing for WhatsApp Business API; remote worldwide contractor role.",
    description: DIALOG_360_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "1e4bb035",
    matchaUrl: "https://matcha.fm/new-job/1e4bb035-c9a3-4f94-b714-f8472ec4df39",
    applyUrl: "https://www.samsara.com/company/careers/roles/7536651?gh_jid=7536651",
    surface: "new-job",
    company: "Samsara",
    companyBlurb:
      "Connected Operations Cloud for physical operations, fleet telematics, and industrial IoT.",
    companyEmployees: 5846,
    fundingRaw: "$930M+ raised, public company (NYSE: IOT) raised",
    title: "Regional Sales Director, Enterprise Select-South East US",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$180k - $240k",
    employmentType: "FULL TIME",
    monthsOfExperience: 96,
    summary:
      "Lead enterprise select sales across the South East US for Samsara Connected Operations Cloud.",
    description: SAMSARA_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "af89dee3",
    matchaUrl: "https://matcha.fm/new-job/af89dee3-d4ef-4b71-86ed-9677d26d221e",
    applyUrl: "https://www.samsara.com/company/careers/roles/7554866?gh_jid=7554866",
    surface: "new-job",
    company: "Samsara",
    companyBlurb:
      "Connected Operations Cloud for physical operations, fleet telematics, and industrial IoT.",
    companyEmployees: 5846,
    fundingRaw: "$930M+ raised, public company (NYSE: IOT) raised",
    title: "Regional Sales Director, Enterprise Select-South East US",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$180k - $240k",
    employmentType: "FULL TIME",
    monthsOfExperience: 96,
    summary:
      "Lead enterprise select sales across the South East US for Samsara Connected Operations Cloud.",
    description: SAMSARA_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "24bf897b",
    matchaUrl: "https://matcha.fm/new-job/24bf897b-5b03-4d3f-8114-b1d0437f1da5",
    surface: "new-job",
    company: "Samsara",
    companyBlurb:
      "Connected Operations Cloud for physical operations, fleet telematics, and industrial IoT.",
    companyEmployees: 5846,
    fundingRaw: "$930M+ raised, public company (NYSE: IOT) raised",
    title: "Regional Sales Director, Enterprise Select-South East US",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$180k - $240k",
    employmentType: "FULL TIME",
    monthsOfExperience: 96,
    summary:
      "Lead enterprise select sales across the South East US for Samsara Connected Operations Cloud.",
    description: SAMSARA_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "a7881884",
    matchaUrl: "https://matcha.fm/new-job/a7881884-88f2-42ed-a568-3dbe63e83e75",
    surface: "new-job",
    company: "Samsara",
    companyBlurb:
      "Connected Operations Cloud for physical operations, fleet telematics, and industrial IoT.",
    companyEmployees: 5846,
    fundingRaw: "$930M+ raised, public company (NYSE: IOT) raised",
    title: "Regional Sales Director, Enterprise Select-South East US",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$180k - $240k",
    employmentType: "FULL TIME",
    monthsOfExperience: 96,
    summary:
      "Lead enterprise select sales across the South East US for Samsara Connected Operations Cloud.",
    description: SAMSARA_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "212d164b",
    matchaUrl: "https://matcha.fm/new-job/212d164b-9c77-4f6e-9820-ac0c429d163a",
    applyUrl: "https://careers.airbnb.com/positions/8506360?gh_jid=8506360",
    surface: "new-job",
    company: "Airbnb",
    companyBlurb: "Airbnb connects guests and hosts worldwide through unique stays and experiences.",
    companyEmployees: 73459,
    fundingRaw: "$9.3B total funding raised",
    title: "Senior Manager, Partner Service Delivery",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$176k - $220k",
    employmentType: "FULL TIME",
    monthsOfExperience: 96,
    summary: "Lead partner service delivery operations across the Americas for Airbnb.",
    description: AIRBNB_EN_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "def2d909",
    matchaUrl: "https://matcha.fm/new-job/def2d909-01be-45f0-86c1-e7946ea35033",
    surface: "new-job",
    company: "Airbnb",
    companyBlurb: "Airbnb connects guests and hosts worldwide through unique stays and experiences.",
    companyEmployees: 73459,
    fundingRaw: "$9.3B total funding raised",
    title: "Senior Manager, Partner Service Delivery",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$176k - $220k",
    employmentType: "FULL TIME",
    monthsOfExperience: 96,
    summary: "Lead partner service delivery operations across the Americas for Airbnb.",
    description: AIRBNB_EN_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "6a3e4e5f",
    matchaUrl: "https://matcha.fm/new-job/6a3e4e5f-83f1-405b-83a3-0e7fe5dff902",
    surface: "new-job",
    company: "Airbnb",
    companyBlurb: "Airbnb connects guests and hosts worldwide through unique stays and experiences.",
    companyEmployees: 73459,
    fundingRaw: "$9.3B total funding raised",
    title: "Senior Manager, Partner Service Delivery",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$176k - $220k",
    employmentType: "FULL TIME",
    monthsOfExperience: 96,
    summary: "Lead partner service delivery operations across the Americas for Airbnb.",
    description: AIRBNB_EN_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "a0009e78",
    matchaUrl: "https://matcha.fm/new-job/a0009e78-0234-452f-9496-550d4c6d46ce",
    applyUrl: "https://careers.airbnb.com/positions/8499341?gh_jid=8499341",
    surface: "new-job",
    company: "Airbnb",
    companyBlurb: "Airbnb connects guests and hosts worldwide through unique stays and experiences.",
    companyEmployees: 73459,
    fundingRaw: "$9.3B total funding raised",
    title: "Gestionnaire principal(e), Prestation de services des partenaires – Amériques",
    claimedRegions: ["Canada"],
    claimedDirectory: "featured",
    salaryRaw: "$176k - $220k",
    employmentType: "FULL TIME",
    monthsOfExperience: 96,
    summary:
      "Diriger la prestation de services des partenaires dans les Amériques pour Airbnb (affichage bilingue Canada).",
    description: AIRBNB_FR_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "cffe9485",
    matchaUrl: "https://matcha.fm/new-job/cffe9485-5480-44a7-8ac0-94cb5e43f7b9",
    surface: "new-job",
    company: "Resend",
    companyBlurb: "Developer-focused email platform and tools.",
    companyEmployees: 79,
    fundingRaw: "$21.5M raised",
    title: "Recruiter",
    claimedRegions: ["Europe"],
    claimedDirectory: "featured",
    salaryRaw: "$125k - $200k",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary: "Source and close founding-caliber engineers and GTM builders remotely across Europe.",
    description: RESEND_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "048dfb2b",
    matchaUrl: "https://matcha.fm/new-job/048dfb2b-d7a7-49d6-b554-26b881867811",
    surface: "new-job",
    company: "Resend",
    companyBlurb: "Developer-focused email platform and tools.",
    companyEmployees: 79,
    fundingRaw: "$21.5M raised",
    title: "Recruiter",
    claimedRegions: ["United States", "Canada", "Latin America"],
    claimedDirectory: "featured",
    salaryRaw: "$125k - $200k",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary:
      "Source and close founding-caliber engineers and GTM builders remotely across US, Canada, and LATAM.",
    description: RESEND_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "74c799d5",
    matchaUrl: "https://matcha.fm/new-job/74c799d5-4874-4af6-92d1-99631a138487",
    surface: "new-job",
    company: "Veeam Software",
    companyBlurb: "Veeam: trusted data and safe AI provider enabling scalable AI.",
    companyEmployees: 7789,
    fundingRaw: "$2.51B+ total funding; acquired by Insight Partners for $5B",
    title: "Sales Systems Engineer III",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$155k - $185k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary: "Technical pre-sales engineering for enterprise backup and cloud recovery accounts.",
    description: VEEAM_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "4f85c49f",
    matchaUrl: "https://matcha.fm/new-job/4f85c49f-61c1-4ad5-87e0-e6c2a40826d3",
    surface: "new-job",
    company: "Veeam Software",
    companyBlurb: "Veeam: trusted data and safe AI provider enabling scalable AI.",
    companyEmployees: 7789,
    fundingRaw: "$2.51B+ total funding; acquired by Insight Partners for $5B",
    title: "Sales Systems Engineer III",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$155k - $185k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary: "Technical pre-sales engineering for enterprise backup and cloud recovery accounts.",
    description: VEEAM_DESC,
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "onespan-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/fb578b8d-eeca-457a-b82c-2643bd5df0ee",
    surface: "new-job",
    company: "OneSpan",
    companyBlurb: "OneSpan secures digital identities and agreements for trusted global experiences.",
    companyEmployees: 677,
    fundingRaw: "$100M post-IPO debt raised",
    title: "Technical Consultant CyberSecurity",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$130k - $145k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary: "Own cloud security posture and IAM automation for banking authentication services.",
    description:
      "Design zero-trust cloud controls, Kubernetes hardening, and security telemetry across AWS and Azure production environments.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "numerix-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/a6341250-a596-4d8e-a2c2-cc91a387681d",
    surface: "new-job",
    company: "Numerix",
    companyBlurb: "Financial technology firm delivering analytics, software, and risk-pricing innovation.",
    companyEmployees: 568,
    fundingRaw: "Private equity acquisition by Genstar Capital raised",
    title: "Market Data Product Specialist",
    claimedRegions: ["Asia-Pacific"],
    claimedDirectory: "featured",
    salaryRaw: "$160k - $200k",
    employmentType: "FULL TIME",
    monthsOfExperience: 48,
    summary: "Build high-throughput derivatives pricing engines in C++ and Python.",
    description:
      "Implement distributed Monte Carlo valuation and risk analytics services for institutional capital markets clients.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "new-relic-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/7a439390-ba93-4d25-b895-82a6c2858a15",
    surface: "new-job",
    company: "New Relic",
    companyBlurb: "Open AI-powered observability unifies telemetry, automates actions, protects revenue.",
    companyEmployees: 3097,
    fundingRaw: "$6.5B private equity (plus prior venture/post-IPO funding) raised",
    title: "Product Manager - Data Platform",
    claimedRegions: ["United States", "Asia-Pacific"],
    claimedDirectory: "featured",
    salaryRaw: "$145k - $300k",
    employmentType: "FULL TIME",
    monthsOfExperience: 84,
    summary: "Scale multi-petabyte OpenTelemetry ingestion pipelines and query engines.",
    description:
      "Architect fault-tolerant ingestion, indexing, and real-time alerting infrastructure serving global enterprise telemetry workloads.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "ninjaone-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/996365f8-cb8f-4d55-a083-939ce4db7850",
    surface: "new-job",
    company: "NinjaOne",
    companyBlurb: "Unified IT platform automating endpoint management for 40,000+ customers globally.",
    companyEmployees: 2694,
    fundingRaw: "$1.8115B total funding raised",
    title: "Technical Alliances Lead – Integrations",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$154k - $210k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary: "Build high-availability endpoint management APIs in Java and Go.",
    description:
      "Own real-time patch orchestration services managing millions of enterprise Windows, macOS, and Linux endpoints.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "snowflake-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/f7d314e2-1dcb-4fa7-90f1-4f96b0b48e78",
    surface: "new-job",
    company: "Snowflake",
    companyBlurb: "AI Data Cloud enables secure, scalable data collaboration across organizations.",
    companyEmployees: 11906,
    fundingRaw: "$8.01B total funding",
    title: "Account Executive",
    claimedRegions: ["United States", "Canada"],
    claimedDirectory: "featured",
    salaryRaw: "$190k - $260k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary: "Optimize vectorized SQL execution engines across distributed cloud storage.",
    description:
      "Design query optimizer passes, memory management, and elastic compute scaling in C++ and Java.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "statusphere-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/3b739cf1-7880-43e9-a362-d4d321139392",
    surface: "new-job",
    company: "Statusphere Inc",
    companyBlurb: "AI platform automating micro-influencer commerce for brands at scale.",
    companyEmployees: 108,
    fundingRaw: "$18.7M Series A",
    title: "Fullstack Engineer",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$102k - $120k",
    employmentType: "FULL TIME",
    monthsOfExperience: 48,
    summary: "Own core creator matchmaking workflows in TypeScript, React, Node.js, and Postgres.",
    description:
      "Ship end-to-end product features for automated creator fulfillment, analytics dashboards, and campaign orchestration at a fully remote Series A startup.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "vcluster-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/61a7ffe7-7b4b-406c-9b89-591677a17089",
    surface: "new-job",
    company: "vCluster Labs",
    companyBlurb: "Open-source tools to simplify Kubernetes, enable multi-tenancy, reduce costs.",
    companyEmployees: 129,
    fundingRaw: "$24M Series A",
    title: "Customer Support Engineer",
    claimedRegions: ["United States", "Canada", "Europe"],
    claimedDirectory: "featured",
    salaryRaw: "€95k - €125k",
    employmentType: "FULL TIME",
    monthsOfExperience: 48,
    summary: "Build open-source virtual Kubernetes control planes in Go; 100% remote.",
    description:
      "Design cluster isolation, controller syncers, and high-density multi-tenant scheduling for Kubernetes platform teams worldwide.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "andesite-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/6920fb90-bb3e-4dff-a38d-d496ff4d25c4",
    surface: "new-job",
    company: "Andesite",
    companyBlurb: "Build security products enabling human-AI collaboration against advanced cyber threats.",
    companyEmployees: 58,
    fundingRaw: "$38.25M Seed",
    title: "Software Engineer - Full Stack",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$180k - $240k",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary: "Build fast interactive SOC investigation UIs and agentic APIs in TypeScript and Python.",
    description:
      "Work directly with founders to ship real-time security investigation graphs, LLM triage pipelines, and low-latency React interfaces.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "escape-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/6fd6f9d3-61d1-48f3-91d0-7ec1ae6a4c30",
    surface: "new-job",
    company: "Escape Technologies",
    companyBlurb: "Automates offensive security lifecycle: attack surface management, AI pentesting, smart DAST.",
    companyEmployees: 80,
    fundingRaw: "$23.8M total funding",
    title: "Enterprise Account Executive | AI AppSec",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "€85k - €115k",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary: "Ship GraphQL/REST attack surface discovery and developer remediation workflows.",
    description:
      "Build TypeScript, React, and Python scanning engines that automatically discover shadow APIs and verify business-logic flaws.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "aios-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/71eef6b2-ee39-41ca-9e51-64a148e31656",
    surface: "new-job",
    company: "AIOS",
    companyBlurb: "AI operating system automating customer lifecycle workflows for modern teams.",
    companyEmployees: 28,
    fundingRaw: "$12M Seed",
    title: "Head of Lifecycle at AIOS — Remote, $175k–$275k/yr + bonus + equity at AIOS",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$175k - $275k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary: "Own lifecycle activation, retention automation, and CRM experimentation remotely.",
    description:
      "Partner with product and growth leadership to build event-driven onboarding, lifecycle messaging, and retention experiments.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "accuweather-new-job-01",
    matchaUrl: "https://matcha.fm/new-job/e111b872-c0c3-4903-9129-e1449949442c",
    surface: "new-job",
    company: "AccuWeather Careers",
    companyBlurb: "Most accurate global weather forecasts and meteorological data services.",
    companyEmployees: 520,
    fundingRaw: null,
    title: "Account Executive",
    claimedRegions: ["United States"],
    claimedDirectory: "featured",
    salaryRaw: "$145k - $175k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary: "Maintain high-volume meteorological data pipelines on AWS and Snowflake.",
    description:
      "Build real-time forecast ingestion, geospatial indexing, and low-latency weather APIs serving hundreds of millions of daily requests.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },

  // =========================================================================
  // 2. /jobs/full-stack-engineer/ca SURFACE (10 real audited postings)
  // =========================================================================
  {
    id: "d3ce4c2f-e3d2-437a-a150-c1261044ac33",
    matchaUrl: "https://matcha.fm/new-job/d3ce4c2f-e3d2-437a-a150-c1261044ac33",
    applyUrl: "https://www.ycombinator.com/companies/medme-health/jobs/y9weUVN-sr-full-stack-software-engineer-backend-ai-products",
    surface: "full-stack-ca",
    company: "MedMe Health",
    companyBlurb: "Cloud pharmacy clinical services platform modernizing community healthcare.",
    companyEmployees: 85,
    fundingRaw: "$3.67M total funding",
    title: "Sr. Full Stack Software Engineer (Backend - AI products)",
    claimedRegions: ["United States", "Canada"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "$116k - $156k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary:
      "US citizen/visa only, hybrid Toronto 2–3 days/week or exceptional remote US; build backend services and AI clinical tools in TypeScript, Node.js, React, and PostgreSQL.",
    description:
      "Own backend architecture and AI clinical workflows for MedMe Health. Applicants must be US citizen/visa only and able to work hybrid Toronto 2–3 days/week or exceptional remote US.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "0cc3273e",
    matchaUrl: "https://matcha.fm/new-job/0cc3273e-e7d6-42ef-b8a8-534ccfde4fd2",
    applyUrl: "https://windsorai.teamtailor.com/jobs/8774718-full-stack-marketer",
    surface: "full-stack-ca",
    company: "Windsor AI",
    companyBlurb: "Marketing data integration and multi-touch attribution connectors.",
    companyEmployees: 25,
    fundingRaw: "$5M Seed",
    title: "Full Stack Marketer",
    claimedRegions: ["Canada", "Worldwide"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "$90k - $120k",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary:
      "Own SEO, GA4 attribution, Google Ads, paid acquisition funnels, landing-page CRO, and demand generation campaigns.",
    description:
      "Drive inbound pipeline via technical SEO, GA4 reporting, Google Ads bid optimization, HubSpot lifecycle emails, and content syndication.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "24cb76e4",
    matchaUrl: "https://matcha.fm/new-job/24cb76e4-43b7-4533-9bd5-ea0d63cdacdd",
    surface: "full-stack-ca",
    company: "Affirm",
    companyBlurb: "Consumer payment network providing transparent buy-now-pay-later financing.",
    companyEmployees: 3243,
    fundingRaw: "$7.57B total raised raised",
    title: "Analytics Lead, Full Stack (Merchant Pricing)",
    claimedRegions: ["Canada"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "C$145K - C$205K",
    employmentType: "FULL TIME",
    monthsOfExperience: 72,
    summary:
      "Own merchant pricing analytics, financial modeling in Excel, credit unit economics, and commercial deal desk pricing models.",
    description:
      "Lead finance and merchant pricing strategy across enterprise retail deals using Excel financial models, SQL dashboards, and margin forecasting.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "1a502867",
    matchaUrl: "https://matcha.fm/new-job/1a502867-47e4-48f9-907f-abb1942e9f44",
    surface: "full-stack-ca",
    company: "SignalFire — VC Backed Startups",
    companyBlurb: "Venture capital firm matching engineers into its portfolio talent network.",
    companyEmployees: 90,
    fundingRaw: null,
    title: "Staff Full Stack Software Engineer - VC Backed Startups",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "$170K - $250K",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary:
      "Submit once to 100+ startups via SignalFire's VC Backed Startups portfolio talent network.",
    description:
      "Join our portfolio talent network to get matched with SignalFire VC-backed startups hiring remote full-stack engineers.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "1ee61daf",
    matchaUrl: "https://matcha.fm/job/1ee61daf-968d-4b1f-8718-07368ab49f8c",
    surface: "full-stack-ca",
    company: "Push Operations",
    companyBlurb: "People management, payroll, and scheduling software for restaurants and hospitality.",
    companyEmployees: 120,
    fundingRaw: "$15M Series A",
    title: "Full Stack Software Engineer - Platform",
    claimedRegions: ["Canada"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "C$90K - C$130K",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary: "Own platform APIs and React frontends for hospitality payroll; 100% remote Canada.",
    description: PUSH_OPS_DESC,
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "e0759b1a",
    matchaUrl: "https://matcha.fm/job/e0759b1a-a97f-4d3a-bcab-6c8bd87a9820",
    surface: "full-stack-ca",
    company: "Push Operations",
    companyBlurb: "People management, payroll, and scheduling software for restaurants and hospitality.",
    companyEmployees: 120,
    fundingRaw: "$15M Series A",
    title: "Full Stack Software Engineer - Platform",
    claimedRegions: ["Canada"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "C$90K - C$130K",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary: "Own platform APIs and React frontends for hospitality payroll; 100% remote Canada.",
    description: PUSH_OPS_DESC,
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "aerovect-fs-ca-01",
    matchaUrl: "https://matcha.fm/new-job/ce883f3d-afc4-4b05-9854-878a0216e21e",
    surface: "full-stack-ca",
    company: "AeroVect",
    companyBlurb: "Autonomous ground support vehicles and fleet operations software for airports.",
    companyEmployees: 35,
    fundingRaw: "$12M Seed",
    title: "Staff Full Stack Engineer, Infrastructure",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "CA$175k - CA$215k",
    employmentType: "FULL TIME",
    monthsOfExperience: 84,
    summary:
      "Own full-stack apps and services for airport autonomous-vehicle operations, customer dashboards, and internal drive-data tools; 7+ years, TypeScript, React, backend/APIs.",
    description:
      "Build real-time telemetry dashboards, fleet mission control APIs, and internal robotics data tooling in TypeScript, React, Python, and PostgreSQL. Fully remote across Canada and the US.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "finni-fs-ca-01",
    matchaUrl: "https://matcha.fm/new-job/4004d34c-0c03-4b74-9853-d19de50b51b7",
    surface: "full-stack-ca",
    company: "Finni Health",
    companyBlurb: "Practice-in-a-box platform powering independent pediatric autism care providers.",
    companyEmployees: 40,
    fundingRaw: "$19M Series A",
    title: "Full-Stack Software Developer 2",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "$120K - $160K",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary:
      "Ship clinical scheduling, billing, and provider workflows in TypeScript, React, Node.js, and Postgres; remote Canada or US.",
    description:
      "Own end-to-end product engineering across our clinician portal, EHR integrations, and automated insurance workflows. Authorized to work in the US or Canada.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "cardata-fs-ca-01",
    matchaUrl: "https://matcha.fm/new-job/10ac9e6a-ab5d-4c1f-a900-ef05f37369ee",
    surface: "full-stack-ca",
    company: "Cardata",
    companyBlurb: "Vehicle reimbursement and mileage compliance software for mobile workforces.",
    companyEmployees: 140,
    fundingRaw: "$100M Growth",
    title: "Full-Stack Software Engineer, Integrations",
    claimedRegions: ["Canada"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "C$130K - C$150K",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary:
      "Build mileage compliance web apps and REST APIs in TypeScript, React, and Ruby/Node; 100% remote in Canada.",
    description:
      "Collaborate with product designers and backend engineers to deliver driver reimbursement portals, analytics APIs, and automated tax reporting.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "infisical-fs-ca-01",
    matchaUrl: "https://matcha.fm/jobs/full-stack-engineer/ca",
    surface: "full-stack-ca",
    company: "Infisical",
    companyBlurb: "Open-source secrets management and PKI platform for engineering teams (YC W23).",
    companyEmployees: 30,
    fundingRaw: "$16M Series A",
    title: "Full Stack Engineer",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "$140k - $180k",
    employmentType: "FULL TIME",
    monthsOfExperience: 24,
    summary:
      "Build open-source secrets sync, KMS APIs, and React developer dashboards in TypeScript and PostgreSQL; fully remote US/Canada.",
    description:
      "Ship core security workflows, SDK integrations, and RBAC policies in TypeScript, React, Fastify, and PostgreSQL with zero in-office requirement.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },

  // =========================================================================
  // 3. /jobs/new-grad SURFACE (9 real audited postings)
  // =========================================================================
  {
    id: "7977ea76-b43e-4396-a88a-499efcf6c97f",
    matchaUrl: "https://matcha.fm/new-job/7977ea76-b43e-4396-a88a-499efcf6c97f",
    applyUrl: "https://job-boards.greenhouse.io/terrapowerllc/jobs/4370694009",
    surface: "new-grad",
    company: "TerraPower LLC.",
    companyBlurb: "Nuclear energy innovation company developing Natrium advanced reactors.",
    companyEmployees: 1147,
    fundingRaw: "$1.49B+ funding raised",
    title: "Principal Nuclear Licensing Engineer",
    claimedRegions: ["United States"],
    claimedDirectory: "new-grad",
    salaryRaw: "$123k - $193k",
    employmentType: "FULL TIME",
    monthsOfExperience: 120,
    summary:
      "Lead NRC licensing strategy for advanced nuclear reactors; requires 15–20+ years of nuclear regulatory licensing experience.",
    description:
      "Serve as principal regulatory authority preparing NRC safety analysis reports. Minimum 15-20+ years experience in commercial nuclear licensing required.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "23db0470-ca9c-4ffe-ad61-7f637f48f1a4",
    matchaUrl: "https://matcha.fm/job/23db0470-ca9c-4ffe-ad61-7f637f48f1a4",
    surface: "new-grad",
    company: "AUTO1 Group",
    companyBlurb: "European digital automotive trading platform for used vehicles.",
    companyEmployees: 6000,
    fundingRaw: "Public company (ETR: AG1)",
    title: "Expert (Staff) Data Scientist (f/m/x)",
    claimedRegions: ["Europe"],
    claimedDirectory: "new-grad",
    salaryRaw: "€95k - €120k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary:
      "Own dynamic vehicle pricing models across European markets; requires 5+ years of production ML and data science experience.",
    description:
      "Lead architecture for real-time automotive pricing algorithms and causal inference experiments. Candidates must bring 5+ years experience shipping ML systems.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "48289277",
    matchaUrl: "https://matcha.fm/new-job/48289277-d0dc-4733-8531-92b76fe01fc3",
    surface: "new-grad",
    company: "Grafana Labs",
    companyBlurb: "Grafana Labs builds Grafana Cloud managed observability with AI insights.",
    companyEmployees: 1976,
    fundingRaw: "$1.055B total funding raised",
    title: "Senior Observability Architect | UK | Remote",
    claimedRegions: ["United Kingdom"],
    claimedDirectory: "new-grad",
    salaryRaw: "£124k - £148k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary:
      "Guide enterprise customers adopting Prometheus, Loki, Tempo, and Grafana Cloud; requires 5+ years observability architecture experience.",
    description:
      "Lead enterprise observability migrations, telemetry schema design, and high-scale Kubernetes monitoring engagements across the UK. 5+ years experience required.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "136ab8ee-e2d2-4642-8ea7-e35705e3edd7",
    matchaUrl: "https://matcha.fm/new-job/136ab8ee-e2d2-4642-8ea7-e35705e3edd7",
    surface: "new-grad",
    company: "Grafana Labs",
    companyBlurb: "Grafana Labs builds Grafana Cloud managed observability with AI insights.",
    companyEmployees: 1976,
    fundingRaw: "$1.055B total funding raised",
    title: "Senior Observability Architect | Germany | Remote",
    claimedRegions: ["Europe"],
    claimedDirectory: "new-grad",
    salaryRaw: "€136k - €162k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary:
      "Lead enterprise observability architecture for Benelux accounts; must be located in the Netherlands; 5+ years experience.",
    description:
      "Architect Prometheus, Loki, and Grafana Cloud deployments for European enterprise accounts. Candidate must be located in the Netherlands with 5+ years experience.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "14571bc1-1c3b-496c-9e96-da14722ec811",
    matchaUrl: "https://matcha.fm/new-job/14571bc1-1c3b-496c-9e96-da14722ec811",
    applyUrl: "https://www.ycombinator.com/companies/whatnot/jobs/aekFrjb-sales-development-representative",
    surface: "new-grad",
    company: "Whatnot",
    companyBlurb: "Live-shopping social marketplace for collectibles, fashion, and electronics.",
    companyEmployees: 2336,
    fundingRaw: "$1.52B total funding raised",
    title: "Sales Development Representative",
    claimedRegions: ["United States"],
    claimedDirectory: "new-grad",
    salaryRaw: "$80k - $90k",
    employmentType: "FULL TIME",
    monthsOfExperience: 6,
    summary:
      "Prospect and onboard new live-stream sellers; must be within 50 miles of Los Angeles, San Francisco, or New York hubs.",
    description:
      "As a remote co-located team anchored in hubs, all SDRs must live within 50 miles of Los Angeles, San Francisco, or New York hubs for regular team collaboration.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "effc35dd",
    matchaUrl: "https://matcha.fm/new-job/effc35dd-58d7-4f7f-86e6-d5b72b19a50f",
    surface: "new-grad",
    company: "www.polarise.eu",
    companyBlurb: "European AI infrastructure scale-up offering cloud GPU products.",
    companyEmployees: 45,
    fundingRaw: "$10M Seed",
    title: "Business Development Representative – Cloud Products (m/f/d)",
    claimedRegions: ["Europe"],
    claimedDirectory: "new-grad",
    salaryRaw: "€60k - €70k",
    employmentType: "FULL TIME",
    monthsOfExperience: 6,
    summary:
      "Build GPU cluster orchestration and Python automation for European AI compute; 0–1 years experience, fully remote Europe.",
    description:
      "Great opportunity for recent CS graduates to work on Kubernetes GPU scheduling, Linux networking, and observability pipelines across Europe.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "arzana-ng-01",
    matchaUrl: "https://matcha.fm/job/2bd10a4a-fa45-4c92-bce4-823b7f25df4b",
    surface: "new-grad",
    company: "Arzana",
    companyBlurb: "AI agents for manufacturers (YC-backed seed stage).",
    companyEmployees: 12,
    fundingRaw: "$4M Seed",
    title: "Forward Deployed Engineer",
    claimedRegions: ["United States"],
    claimedDirectory: "new-grad",
    salaryRaw: "$110K - $130K",
    employmentType: "FULL TIME",
    monthsOfExperience: 0,
    summary:
      "Ship customer-facing LLM document extraction and ERP integrations in Python and TypeScript; 0–1 years experience, YC seed startup.",
    description:
      "Ideal for new grads who love shipping fast directly with customers. Build Python extraction pipelines, React operator consoles, and ERP connectors remotely.",
    postedLabel: "new today",
    isLiveAuditRow: true,
  },
  {
    id: "evio-ng-01",
    matchaUrl: "https://matcha.fm/new-job/64cc54d3-da5b-4f35-b936-6a04a800965c",
    surface: "new-grad",
    company: "Evio",
    companyBlurb: "Pharmacy benefit transparency and clinical analytics platform.",
    companyEmployees: 45,
    fundingRaw: "$25M Series A",
    title: "Associate AI Software Engineer",
    claimedRegions: ["United States"],
    claimedDirectory: "new-grad",
    salaryRaw: "$85K - $100K",
    employmentType: "FULL TIME",
    monthsOfExperience: 0,
    summary:
      "Build healthcare data APIs and React dashboards in Python and TypeScript; 0+ years experience, fully remote US.",
    description:
      "Join a supportive startup engineering team shipping modern healthcare analytics tools. Open to 2025/2026 computer science graduates.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "canonical-ng-01",
    matchaUrl: "https://matcha.fm/new-job/4dd23523-6b22-4885-b569-2a47df7665df",
    surface: "new-grad",
    company: "Canonical",
    companyBlurb: "Publisher of Ubuntu Linux and open-source cloud infrastructure.",
    companyEmployees: null,
    fundingRaw: null,
    title: "Graduate Software Engineer, Open Source and Linux, Canonical Ubuntu",
    claimedRegions: ["Worldwide"],
    claimedDirectory: "new-grad",
    salaryRaw: "$85k - $110k",
    employmentType: "FULL TIME",
    monthsOfExperience: 0,
    summary:
      "Build open-source Python, Go, and Rust tooling across Ubuntu and cloud infrastructure; 0–1 years experience, fully remote worldwide.",
    description:
      "Entry-level graduate software engineering role contributing to open-source Linux, Kubernetes, and developer tooling from home.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },

  // =========================================================================
  // 4. /jobs/ai/ca SURFACE (11 real audited postings)
  // =========================================================================
  {
    id: "19aabb01",
    matchaUrl: "https://matcha.fm/job/19aabb01-c7e8-477f-8b10-5080dc218c8a",
    surface: "ai-ca",
    company: "Aptura",
    companyBlurb: "Expert domain data curation and rubric evaluation marketplace for frontier AI labs.",
    companyEmployees: 80,
    fundingRaw: "$12M Seed",
    title: "Public Sector Finance & Procurement AI Research Contributor",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "ai",
    salaryRaw: "$55 - $85 / hr",
    employmentType: "CONTRACTOR",
    monthsOfExperience: 36,
    summary:
      "Evaluate AI model responses and write grading rubrics for public-sector procurement and government budgets; hourly contractor gig.",
    description:
      "Part-time domain expert contributor role designing prompt tasks, grading rubrics, and Excel budget reviews to evaluate AI outputs. Requires strong attention to detail and written communication.",
    skillsExtracted: [
      "Attention to detail",
      "Written communication",
      "Task design",
      "Excel",
      "AI evaluation",
    ],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "207f4c73",
    matchaUrl: "https://matcha.fm/job/207f4c73-7506-48ec-a032-8636ef02c899",
    surface: "ai-ca",
    company: "Aptura",
    companyBlurb: "Expert domain data curation and rubric evaluation marketplace for frontier AI labs.",
    companyEmployees: 80,
    fundingRaw: "$12M Seed",
    title: "Financial Reporting & Close (CPA) AI Research Contributor",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "ai",
    salaryRaw: "$60 - $90 / hr",
    employmentType: "CONTRACTOR",
    monthsOfExperience: 36,
    summary:
      "CPA domain expert contractor evaluating AI outputs on GAAP/IFRS close reconciliations and Excel spreadsheets.",
    description:
      "Design complex financial close tasks and scoring rubrics to evaluate AI outputs for accounting workflows. Flexible freelance contractor hours; Excel and attention to detail required.",
    skillsExtracted: [
      "Attention to detail",
      "Excel",
      "Written communication",
      "Task design",
      "AI evaluation",
    ],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "aptura-sample-03",
    matchaUrl: "https://matcha.fm/jobs/ai/ca",
    surface: "ai-ca",
    company: "Aptura",
    companyBlurb: "Expert domain data curation and rubric evaluation marketplace for frontier AI labs.",
    companyEmployees: 80,
    fundingRaw: "$12M Seed",
    title: "Corporate Tax & Audit AI Research Contributor",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "ai",
    salaryRaw: "$60 - $90 / hr",
    employmentType: "CONTRACTOR",
    monthsOfExperience: 36,
    summary:
      "Representative sample of the 22 Aptura contractor gigs on /jobs/ai/ca (41.5% of page): evaluate AI outputs on corporate tax workpapers.",
    description:
      "Freelance CPA/tax domain expert contributor writing prompt tasks, grading rubrics, and Excel reconciliations for LLM training evaluation.",
    skillsExtracted: [
      "Attention to detail",
      "Excel",
      "Task design",
      "Written communication",
      "AI evaluation",
    ],
    postedLabel: "new this week",
    isLiveAuditRow: false,
  },
  {
    id: "db531fa4",
    matchaUrl: "https://matcha.fm/new-job/db531fa4-17a0-4691-b32f-6af6e46d28d4",
    applyUrl: "https://jobs.lever.co/Clearer/251209d1-1d30-4150-a1fd-ed925ce7c01f",
    surface: "ai-ca",
    company: "Clearer.io",
    companyBlurb: "Commerce technology platform unifying search, loyalty, and agentic shopping AI.",
    companyEmployees: 180,
    fundingRaw: "$45M Series B",
    title: "Staff AI Engineer, Agentic Systems",
    claimedRegions: ["United States", "Canada"],
    claimedDirectory: "ai",
    salaryRaw: "$160K - $190K USD",
    employmentType: "FULL TIME",
    monthsOfExperience: 72,
    summary:
      "Architect production multi-agent LLM systems, RAG pipelines, and tool-use evaluations in Python and TypeScript; remote North America.",
    description: CLEARER_DESC,
    skillsExtracted: ["Python", "RAG", "AI evaluation", "Vector databases", "Machine learning"],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "ee0ce2b2",
    matchaUrl: "https://matcha.fm/new-job/ee0ce2b2-ed36-42ab-bc77-d0a00d1bdac7",
    applyUrl: "https://jobs.lever.co/Clearer/b4fde148-be5a-45bb-ad28-b12c0c60a5db",
    surface: "ai-ca",
    company: "Clearer.io",
    companyBlurb: "Commerce technology platform unifying search, loyalty, and agentic shopping AI.",
    companyEmployees: 180,
    fundingRaw: "$45M Series B",
    title: "Staff AI Engineer, Agentic Systems",
    claimedRegions: ["United Kingdom", "Canada"],
    claimedDirectory: "ai",
    salaryRaw: "£90K - £100K GBP",
    employmentType: "FULL TIME",
    monthsOfExperience: 72,
    summary:
      "Architect production multi-agent LLM systems, RAG pipelines, and tool-use evaluations in Python and TypeScript; remote UK/Canada.",
    description: CLEARER_DESC,
    skillsExtracted: ["Python", "RAG", "AI evaluation", "Vector databases", "Machine learning"],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "3d5e57a8",
    matchaUrl: "https://matcha.fm/new-job/3d5e57a8-452f-429c-80be-da0c7263a652",
    surface: "ai-ca",
    company: "Awesome Motive",
    companyBlurb: "Bootstrapped SaaS suite powering 30M+ websites including WPForms and OptinMonster.",
    companyEmployees: 320,
    fundingRaw: "Bootstrapped",
    title: "AI Engineer",
    claimedRegions: ["Canada", "Worldwide"],
    claimedDirectory: "ai",
    salaryRaw: "$130k - $165k",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary: "Ship production LLM agents and retrieval workflows in Python and TypeScript.",
    description: AWESOME_MOTIVE_DESC,
    skillsExtracted: ["Python", "RAG", "Vector databases", "Machine learning"],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "30703586",
    matchaUrl: "https://matcha.fm/new-job/30703586-cd75-4c70-8c51-92dd7d8c9153",
    surface: "ai-ca",
    company: "Awesome Motive",
    companyBlurb: "Bootstrapped SaaS suite powering 30M+ websites including WPForms and OptinMonster.",
    companyEmployees: 320,
    fundingRaw: "Bootstrapped",
    title: "AI Engineer",
    claimedRegions: ["Canada", "Worldwide"],
    claimedDirectory: "ai",
    salaryRaw: "$130k - $165k",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary: "Ship production LLM agents and retrieval workflows in Python and TypeScript.",
    description: AWESOME_MOTIVE_DESC,
    skillsExtracted: ["Python", "RAG", "Vector databases", "Machine learning"],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "599ed1e1",
    matchaUrl: "https://matcha.fm/new-job/599ed1e1-cb70-4517-a12d-8855c36ab586",
    surface: "ai-ca",
    company: "SignalFire — VC Backed Startups",
    companyBlurb: "Venture capital firm matching AI engineers into its portfolio talent network.",
    companyEmployees: 90,
    fundingRaw: null,
    title: "Founding AI Engineer (Senior/Staff) - VC Backed Startups",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "ai",
    salaryRaw: "$170K - $250K",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary:
      "Join SignalFire's VC Backed Startups portfolio talent network to be matched with AI startups.",
    description:
      "Submit once to 100+ startups in the SignalFire portfolio talent network looking for remote AI and LLM engineers.",
    skillsExtracted: ["Python", "Machine learning"],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "trm-ai-ca-01",
    matchaUrl: "https://matcha.fm/new-job/85b37de9-b992-4478-9b5a-4100c04e6743",
    surface: "ai-ca",
    company: "TRM Labs",
    companyBlurb: "Blockchain intelligence and AI financial crime investigation platform.",
    companyEmployees: 280,
    fundingRaw: "$130M Series C",
    title: "Senior AI Engineer (AI Automation)",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "ai",
    salaryRaw: "CA$175k - CA$225k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary:
      "Build agentic graph-investigation LLMs, RAG pipelines, and Kubernetes inference services in Python; remote Canada.",
    description:
      "Architect production RAG retrieval, vector search, evaluation harnesses, and scalable GPU inference services for blockchain threat analysts.",
    skillsExtracted: ["Python", "RAG", "Vector databases", "Kubernetes", "AI evaluation"],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "novisto-ai-ca-01",
    matchaUrl: "https://matcha.fm/new-job/8879f4c0-95e3-4b64-bcdd-dbcc85be087a",
    surface: "ai-ca",
    company: "Novisto",
    companyBlurb: "Enterprise ESG data management and sustainability reporting software.",
    companyEmployees: 110,
    fundingRaw: "$28M Series B",
    title: "Senior AI Engineer",
    claimedRegions: ["Canada"],
    claimedDirectory: "ai",
    salaryRaw: "CA$135k - CA$165k",
    employmentType: "FULL TIME",
    monthsOfExperience: 36,
    summary:
      "Build document-grounded RAG extraction and LLM verification systems in Python and TypeScript; remote Canada.",
    description:
      "Own structured sustainability document parsing, vector database retrieval, and automated evaluation suites in Python and PostgreSQL.",
    skillsExtracted: ["Python", "Machine learning", "RAG", "Vector databases"],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "kalepa-ai-ca-01",
    matchaUrl: "https://matcha.fm/new-job/b6ee41a9-67e2-4bf3-82b0-9eccb7d93c4e",
    surface: "ai-ca",
    company: "Kalepa",
    companyBlurb: "AI underwriting workbench helping commercial insurers bind profitable risk faster.",
    companyEmployees: 90,
    fundingRaw: "$48M Series B",
    title: "Staff Applied AI Engineer - Kalepa for Underwriting",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "ai",
    salaryRaw: "$243K - $345K",
    employmentType: "FULL TIME",
    monthsOfExperience: 48,
    summary:
      "Build multimodal underwriting LLMs, entity resolution models, and Kubernetes ML services in Python; remote Canada/US.",
    description:
      "Develop production ML and LLM pipelines extracting commercial underwriting signals from complex PDFs, loss runs, and geospatial datasets.",
    skillsExtracted: ["Python", "Machine learning", "Kubernetes", "Vector databases"],
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },

  // =========================================================================
  // 5. /jobs/full-stack-engineer/junior SURFACE (3 real audited postings)
  // =========================================================================
  {
    id: "hud-jr-fs-01",
    matchaUrl: "https://matcha.fm/jobs/full-stack-engineer/junior",
    surface: "junior-full-stack",
    company: "HUD",
    companyBlurb: "Evaluation and RL environments platform for frontier AI agents.",
    companyEmployees: 22,
    fundingRaw: "$10M Seed",
    title: "Full-Stack Software Engineer, Design",
    claimedRegions: ["United States", "Canada", "Asia-Pacific"],
    claimedDirectory: "junior-full-stack",
    salaryRaw: "$100K - $225K",
    employmentType: "FULL TIME",
    monthsOfExperience: 12,
    summary:
      "US citizen/visa only; 70-80% overlap with San Francisco or Singapore hours; craft interactive React, TypeScript, and Python developer tools.",
    description:
      "Build crisp agent evaluation consoles and TypeScript/React interfaces. Applicants must be US citizen/visa only with 70-80% overlap with San Francisco or Singapore hours.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "spruce-jr-fs-01",
    matchaUrl: "https://matcha.fm/jobs/full-stack-engineer/junior",
    surface: "junior-full-stack",
    company: "Spruce Systems, Inc.",
    companyBlurb: "Decentralized digital identity and verifiable credentials infrastructure.",
    companyEmployees: 35,
    fundingRaw: "$34M Series A",
    title: "Full-Stack Software Engineer (New Grad) – Remote",
    claimedRegions: ["United States"],
    claimedDirectory: "junior-full-stack",
    salaryRaw: "$110K - $140K",
    employmentType: "FULL TIME",
    monthsOfExperience: 12,
    summary:
      "US work authorization required; fully remote across US timezones; ship TypeScript, React, and Rust identity tools.",
    description:
      "Build digital wallet SDKs and full-stack verification portals in TypeScript, React, and Rust. Fully remote across the United States; US work authorization required.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },
  {
    id: "finni-jr-fs-01",
    matchaUrl: "https://matcha.fm/new-job/4004d34c-0c03-4b74-9853-d19de50b51b7",
    surface: "junior-full-stack",
    company: "Finni Health",
    companyBlurb: "Practice-in-a-box platform powering independent pediatric autism care providers.",
    companyEmployees: 40,
    fundingRaw: "$19M Series A",
    title: "Full-Stack Software Developer 2",
    claimedRegions: ["United States", "Canada"],
    claimedDirectory: "junior-full-stack",
    salaryRaw: "$120K - $160K",
    employmentType: "FULL TIME",
    monthsOfExperience: 12,
    summary:
      "Build clinician scheduling and billing workflows in TypeScript, React, and Postgres; 1+ year experience, fully remote US or Canada.",
    description:
      "Pair with senior engineers to ship end-to-end TypeScript, React, Node.js, and PostgreSQL features with 0 days in office.",
    postedLabel: "new this week",
    isLiveAuditRow: true,
  },

  // =========================================================================
  // 6. /companies & /apply/fse SURFACE (4 real audited postings)
  // =========================================================================
  {
    id: "monzo-co-01",
    matchaUrl: "https://matcha.fm/companies",
    surface: "companies",
    company: "Monzo",
    companyBlurb: "Corporate content didn't resemble Monzo's style.",
    companyEmployees: 5702,
    fundingRaw: "$1.84B total funding",
    title: "Senior Backend Engineer (Go)",
    claimedRegions: ["United Kingdom", "Europe", "Asia-Pacific"],
    claimedDirectory: "featured",
    salaryRaw: "£60k - £108k",
    employmentType: "FULL TIME",
    monthsOfExperience: 48,
    summary: "Build cloud-native distributed banking microservices in Go and Kubernetes.",
    description:
      "Design high-reliability payment ledgers, Cassandra storage services, and real-time fraud detection microservices.",
    postedLabel: "Posted today",
    isLiveAuditRow: true,
  },
  {
    id: "lightspeed-co-01",
    matchaUrl: "https://matcha.fm/companies",
    surface: "companies",
    company: "Lightspeed Commerce, Inc.",
    companyBlurb: "Lightspeed platform unifies retail operations, payments, and insights globally.",
    companyEmployees: 3502,
    fundingRaw: "$1,307,887,955 total raised",
    title: "Senior Full Stack Engineer",
    claimedRegions: ["United States", "Canada", "United Kingdom", "Europe", "Asia-Pacific"],
    claimedDirectory: "featured",
    salaryRaw: "CA$140k - CA$180k",
    employmentType: "FULL TIME",
    monthsOfExperience: 60,
    summary: "Build omnichannel retail POS and embedded payment workflows.",
    description:
      "Develop distributed payment integrations, GraphQL APIs, and React merchant consoles for global retail and hospitality brands.",
    postedLabel: "Posted today",
    isLiveAuditRow: true,
  },
  {
    id: "scaleops-co-01",
    matchaUrl: "https://matcha.fm/companies",
    surface: "companies",
    company: "ScaleOps",
    companyBlurb: "Cloud Operating System for AI: context-aware automation cuts costs, boosts performance.",
    companyEmployees: 181,
    fundingRaw: "$209.5M total funding",
    title: "Senior Full Stack Engineer",
    claimedRegions: ["United States", "Europe"],
    claimedDirectory: "featured",
    salaryRaw: "$155k - $195k",
    employmentType: "FULL TIME",
    monthsOfExperience: 48,
    summary: "Build Kubernetes observability dashboards and Go/TypeScript control plane APIs.",
    description:
      "Own real-time cluster savings analytics, policy editors, and cloud cost dashboards in React, TypeScript, and Go at a Series B remote startup.",
    postedLabel: "Posted today",
    isLiveAuditRow: true,
  },
  {
    id: "matcha-fse-01",
    matchaUrl: "https://matcha.fm/apply/fse",
    applyUrl: "https://matcha.fm/apply/fse",
    surface: "companies",
    company: "Matcha.fm",
    companyBlurb:
      "Zero-noise remote startup job matching delivered straight to candidates' inboxes.",
    companyEmployees: null,
    fundingRaw: "Pre-seed",
    title: "Founding Full-stack Software Engineer",
    claimedRegions: ["United States", "Canada", "Europe"],
    claimedDirectory: "featured",
    salaryRaw: "$128K - $150K",
    employmentType: "FULL TIME",
    monthsOfExperience: 12,
    summary:
      "Join founder Fico Krichi to own Matcha's crawler, LLM matching pipeline, and TypeScript/Next.js/Postgres stack; fully remote.",
    description:
      "Build high-signal ingestion pipelines, deterministic evaluation harnesses, PostgreSQL schemas, and product surfaces that cut job-board noise for 20k+ users.",
    postedLabel: "2026-08-11",
    isLiveAuditRow: true,
  },
];

export const LIVE_CHAT_BENCHMARK: LiveChatBenchmarkRow[] = [
  {
    id: "chat-01",
    label: "Live audit query #1 (New grad AI/FS Canada)",
    prompt:
      "New grad AI or full-stack software engineer at an early-stage startup using TypeScript, React, Python, or LangGraph. Remote from Canada (no US-only roles).",
    liveApiCovered: {
      role: true,
      level: false,
      salary: false,
      country: true,
      experience: false,
    },
    expectedCovered: {
      role: true,
      level: true,
      salary: false,
      country: true,
      experience: false,
    },
  },
  {
    id: "chat-02",
    label: "Junior fullstack Canada (C$110k, 1 yr)",
    prompt:
      "Junior fullstack developer, remote in Canada, C$110k, 1 year shipping React and Node apps.",
    liveApiCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
    expectedCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
  },
  {
    id: "chat-03",
    label: "Matcha homepage placeholder #1 (0-to-1 founding EU/CA)",
    prompt:
      "0 to 1 founding fullstack engineer looking for a funded startup with less than 10 people. Remote authorized to work in the EU or Canada.",
    isMatchaHomepagePlaceholder: true,
    liveApiCovered: {
      role: true,
      level: true,
      salary: false,
      country: false,
      experience: false,
    },
    expectedCovered: {
      role: true,
      level: true,
      salary: false,
      country: true,
      experience: false,
    },
  },
  {
    id: "chat-04",
    label: "Entry-level backend Toronto (95k CAD, two co-ops)",
    prompt:
      "Entry-level backend engineer in Toronto, targeting 95k CAD, built FastAPI and Postgres services at two co-ops.",
    liveApiCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
    expectedCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
  },
  {
    id: "chat-05",
    label: "Staff ML engineer US ($220k+, 8 yrs PyTorch)",
    prompt:
      "Staff ML engineer, fully remote US, $220k+, 8 years production PyTorch and distributed training.",
    liveApiCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: false,
    },
    expectedCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
  },
  {
    id: "chat-06",
    label: "Intern/new grad worldwide ($80k+, Waterloo CS)",
    prompt:
      "Intern or new grad software engineer, remote worldwide, $80k+, Waterloo CS student.",
    liveApiCovered: {
      role: true,
      level: false,
      salary: true,
      country: false,
      experience: false,
    },
    expectedCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
  },
  {
    id: "chat-07",
    label: "Mid-level product engineer UK (£85k, 3 yrs)",
    prompt:
      "Mid-level product engineer, TypeScript + React, remote UK, £85k, 3 years at fintech startups.",
    liveApiCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
    expectedCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
  },
  {
    id: "chat-08",
    label: "IC4 frontend Spain (€75k-90k, 4 yrs Next.js)",
    prompt:
      "IC4 frontend engineer, remote in Spain, €75k-90k, 4 years Next.js design systems.",
    liveApiCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: false,
    },
    expectedCovered: {
      role: true,
      level: true,
      salary: true,
      country: true,
      experience: true,
    },
  },
];

export const LIVE_DIRECTORY_COUNTER_BUGS: DirectoryCounterCheck[] = [
  {
    route: "/jobs/full-stack-engineer/ca",
    totalCount: 52,
    renderedCards: 24,
    unlockedCards: 22,
    blurredCards: 2,
    livePlusMore: 30,
    fixedPlusMore: 28,
    liveIndiaHref: "/jobs/india",
    fixedIndiaHref: "/jobs/full-stack-engineer/india",
  },
  {
    route: "/jobs/ai/ca",
    totalCount: 53,
    renderedCards: 24,
    unlockedCards: 22,
    blurredCards: 2,
    livePlusMore: 31,
    fixedPlusMore: 29,
    liveIndiaHref: "/jobs/india",
    fixedIndiaHref: "/jobs/ai/india",
  },
  {
    route: "/jobs/new-grad",
    totalCount: 565,
    renderedCards: 24,
    unlockedCards: 22,
    blurredCards: 2,
    livePlusMore: 543,
    fixedPlusMore: 541,
    liveIndiaHref: "/jobs/india",
    fixedIndiaHref: "/jobs/new-grad/india",
  },
  {
    route: "/jobs/full-stack-engineer/junior",
    totalCount: 5,
    renderedCards: 3,
    unlockedCards: 1,
    blurredCards: 2,
    livePlusMore: 4,
    fixedPlusMore: 2,
    liveIndiaHref: "/jobs/india",
    fixedIndiaHref: "/jobs/full-stack-engineer/junior/india",
  },
];

export const LIVE_AI_CA_SKILLS_BEFORE: Array<{
  skill: string;
  pct: number;
  isNoiseSkill: boolean;
}> = [
  { skill: "Python", pct: 51, isNoiseSkill: false },
  { skill: "Attention to detail", pct: 38, isNoiseSkill: true },
  { skill: "AI evaluation", pct: 32, isNoiseSkill: false },
  { skill: "Machine learning", pct: 23, isNoiseSkill: false },
  { skill: "Kubernetes", pct: 21, isNoiseSkill: false },
  { skill: "Written communication", pct: 19, isNoiseSkill: true },
  { skill: "Task design", pct: 17, isNoiseSkill: true },
  { skill: "Excel", pct: 17, isNoiseSkill: true },
  { skill: "RAG", pct: 17, isNoiseSkill: false },
  { skill: "Vector databases", pct: 15, isNoiseSkill: false },
];

function byId(id: string): RawJobPosting {
  const found = LIVE_AUDIT_JOBS.find((j) => j.id === id);
  if (!found) {
    throw new Error(`Missing audit snapshot job id: ${id}`);
  }
  return found;
}

export const SANDBOX_PRESETS: Array<{
  id: string;
  label: string;
  badge: string;
  job: RawJobPosting;
}> = [
  {
    id: "preset-medme",
    label: "MedMe Health — Hybrid Toronto + US-only on Canada Board",
    badge: "Remote + Work Auth",
    job: byId("d3ce4c2f-e3d2-437a-a150-c1261044ac33"),
  },
  {
    id: "preset-whatnot",
    label: "Whatnot — 50-Mile Hub Radius on /jobs/new-grad",
    badge: "Hub Radius Leak",
    job: byId("14571bc1-1c3b-496c-9e96-da14722ec811"),
  },
  {
    id: "preset-hud",
    label: "HUD — US Citizen/Visa Only Badged CA + APAC",
    badge: "Work Auth Leak",
    job: byId("hud-jr-fs-01"),
  },
  {
    id: "preset-terrapower",
    label: "TerraPower LLC. — 15–20+ Yrs Principal on /jobs/new-grad",
    badge: "Seniority Leak",
    job: byId("7977ea76-b43e-4396-a88a-499efcf6c97f"),
  },
  {
    id: "preset-grafana-de",
    label: "Grafana Labs — Germany Title vs Netherlands Body + 5 Yrs",
    badge: "Geo + Seniority",
    job: byId("136ab8ee-e2d2-4642-8ea7-e35705e3edd7"),
  },
  {
    id: "preset-windsor",
    label: "Windsor AI — Full Stack Marketer on Full-Stack Dev Board",
    badge: "Taxonomy Leak",
    job: byId("0cc3273e"),
  },
  {
    id: "preset-aptura",
    label: "Aptura — CPA AI Research Contributor on /jobs/ai/ca",
    badge: "AI Gig Pollution",
    job: byId("207f4c73"),
  },
  {
    id: "preset-signalfire",
    label: "SignalFire — VC Portfolio Talent Network Aggregator",
    badge: "Talent Network",
    job: byId("1a502867"),
  },
  {
    id: "preset-monzo",
    label: "Monzo — Raw LLM Refusal String + 5,702 Employees",
    badge: "LLM Error + Stage",
    job: byId("monzo-co-01"),
  },
  {
    id: "preset-aios",
    label: "AIOS — Duplicate 'at AIOS' & Salary Clutter in Title",
    badge: "Hygiene Rewrite",
    job: byId("aios-new-job-01"),
  },
  {
    id: "preset-finni",
    label: "Finni Health — Clean Remote Canada/US Series A Startup",
    badge: "Clean Pass",
    job: byId("finni-fs-ca-01"),
  },
  {
    id: "preset-matcha",
    label: "Matcha.fm — Founding Full-Stack Software Engineer",
    badge: "Clean Pass",
    job: byId("matcha-fse-01"),
  },
];

const ARZANA_BDR_NEGATIVE_CONTROL: RawJobPosting = {
  id: "arzana-bdr-control",
  matchaUrl: "https://matcha.fm/jobs/new-grad",
  surface: "new-grad",
  company: "Arzana",
  companyBlurb: "AI order-entry and ERP workflow automation for industrial distributors (YC).",
  companyEmployees: 12,
  fundingRaw: "$4M Seed",
  title: "Business Development Representative",
  claimedRegions: ["United States"],
  claimedDirectory: "new-grad",
  salaryRaw: "$65k - $85k OTE",
  employmentType: "FULL TIME",
  monthsOfExperience: 0,
  summary:
    "Run outbound cold calling, prospecting sequences, and distributor discovery demos with our sales founders.",
  description:
    "Build top-of-funnel outbound pipeline for industrial distribution accounts using cold email, phone outreach, and CRM qualification. No coding required.",
  postedLabel: "new today",
  isLiveAuditRow: false,
};

export const DEDUPE_TEST_PAIRS: Array<{
  id: string;
  label: string;
  jobA: RawJobPosting;
  jobB: RawJobPosting;
}> = [
  {
    id: "pair-360dialog",
    label: "360dialog GmbH — Workable Country-Slot Duplicates (2 of 5)",
    jobA: byId("91518a10-b917-4f6e-9237-bb41877c8ac6"),
    jobB: byId("d2f240de-5c16-4496-be40-de766d1c662a"),
  },
  {
    id: "pair-samsara",
    label: "Samsara — Greenhouse Multi-ID Duplicates (gh_jid 7536651 vs 7554866)",
    jobA: byId("1e4bb035"),
    jobB: byId("af89dee3"),
  },
  {
    id: "pair-airbnb-bilingual",
    label: "Airbnb — Bilingual EN vs FR Cross-Language Duplicate",
    jobA: byId("212d164b"),
    jobB: byId("a0009e78"),
  },
  {
    id: "pair-clearer-currency",
    label: "Clearer.io — Lever Cross-Currency Duplicate (USD vs GBP)",
    jobA: byId("db531fa4"),
    jobB: byId("ee0ce2b2"),
  },
  {
    id: "pair-resend-region",
    label: "Resend — Region-Split Duplicate (Europe vs US/CA/LATAM)",
    jobA: byId("cffe9485"),
    jobB: byId("048dfb2b"),
  },
  {
    id: "pair-arzana-negative",
    label: "Negative Control — Arzana Forward Deployed Eng vs BDR (Same Company)",
    jobA: byId("arzana-ng-01"),
    jobB: ARZANA_BDR_NEGATIVE_CONTROL,
  },
];

export const SQL_MIGRATION_SOURCE = `-- Matcha.fm Pre-Index Signal Gate & Cross-ATS Canonical Deduplication Migration
-- Target: PostgreSQL 15+ (pg_trgm + pgcrypto)
-- Grounded in live matcha.fm audit (2026-12-21):
--   - Collapses cross-ATS country-slot & cross-language duplicates (14.1% of /new-job Page 1)
--   - Enforces deterministic remote/work-auth, seniority, taxonomy & stage gates before indexing
--   - Preserves merged regions, salaries & apply URLs via idempotent ON CONFLICT upserts

BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'gate_verdict') THEN
    CREATE TYPE gate_verdict AS ENUM (
      'pass',
      'rewrite_and_pass',
      'quarantine',
      'reject'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'company_stage_class') THEN
    CREATE TYPE company_stage_class AS ENUM (
      'startup',
      'scaleup',
      'public_or_pe',
      'unknown'
    );
  END IF;
END $$;

-- 1. Canonical deduplicated job groups (1 row per real unique role per company)
CREATE TABLE IF NOT EXISTS canonical_job_groups (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_fingerprint TEXT NOT NULL UNIQUE,
  company_key           TEXT NOT NULL,
  company_display       TEXT NOT NULL,
  canonical_title       TEXT NOT NULL,
  primary_job_id        UUID,
  merged_regions        TEXT[] NOT NULL DEFAULT '{}',
  merged_salaries       TEXT[] NOT NULL DEFAULT '{}',
  apply_urls            TEXT[] NOT NULL DEFAULT '{}',
  source_languages      TEXT[] NOT NULL DEFAULT ARRAY['en']::TEXT[],
  posting_count         INTEGER NOT NULL DEFAULT 1 CHECK (posting_count >= 1),
  gate_verdict          gate_verdict NOT NULL DEFAULT 'pass',
  signal_score          SMALLINT NOT NULL DEFAULT 100 CHECK (signal_score BETWEEN 0 AND 100),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Individual raw ATS/crawled job postings linked to their canonical group
CREATE TABLE IF NOT EXISTS job_postings (
  id                    UUID PRIMARY KEY,
  canonical_group_id    UUID NOT NULL REFERENCES canonical_job_groups(id) ON DELETE CASCADE,
  matcha_url            TEXT NOT NULL UNIQUE,
  ats_provider          TEXT NOT NULL DEFAULT 'generic',
  ats_job_key           TEXT,
  apply_url             TEXT,
  company_raw           TEXT NOT NULL,
  company_clean         TEXT NOT NULL,
  company_stage         company_stage_class NOT NULL DEFAULT 'unknown',
  company_employees     INTEGER CHECK (company_employees IS NULL OR company_employees >= 0),
  funding_raw           TEXT,
  funding_clean         TEXT,
  title_raw             TEXT NOT NULL,
  title_clean           TEXT NOT NULL,
  claimed_regions       TEXT[] NOT NULL DEFAULT '{}',
  normalized_regions    TEXT[] NOT NULL DEFAULT '{}',
  blocked_directories   TEXT[] NOT NULL DEFAULT '{}',
  months_of_experience  SMALLINT CHECK (months_of_experience IS NULL OR months_of_experience >= 0),
  employment_type       TEXT NOT NULL DEFAULT 'FULL TIME',
  language_code         TEXT NOT NULL DEFAULT 'en',
  body_fingerprint      TEXT NOT NULL,
  gate_verdict          gate_verdict NOT NULL,
  signal_score          SMALLINT NOT NULL CHECK (signal_score BETWEEN 0 AND 100),
  violations_json       JSONB NOT NULL DEFAULT '[]'::JSONB,
  is_canonical_primary  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Immutable audit trail for every gate evaluation run
CREATE TABLE IF NOT EXISTS signal_gate_audit_log (
  id            BIGSERIAL PRIMARY KEY,
  job_id        UUID NOT NULL REFERENCES job_postings(id) ON DELETE CASCADE,
  gate_verdict  gate_verdict NOT NULL,
  signal_score  SMALLINT NOT NULL CHECK (signal_score BETWEEN 0 AND 100),
  rule_codes    TEXT[] NOT NULL DEFAULT '{}',
  latency_ms    NUMERIC(8, 3) NOT NULL DEFAULT 0,
  evaluated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigram indexes for fuzzy cross-ATS & bilingual candidate recall
CREATE INDEX IF NOT EXISTS idx_canonical_groups_title_trgm
  ON canonical_job_groups USING GIN (canonical_title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_canonical_groups_company_trgm
  ON canonical_job_groups USING GIN (company_key gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_canonical_groups_active_pass
  ON canonical_job_groups (updated_at DESC)
  WHERE gate_verdict IN ('pass', 'rewrite_and_pass');

CREATE INDEX IF NOT EXISTS idx_canonical_groups_regions_gin
  ON canonical_job_groups USING GIN (merged_regions);

-- Prevent duplicate ingestion of the same ATS job ID across crawler retries
CREATE UNIQUE INDEX IF NOT EXISTS uq_job_postings_ats_key
  ON job_postings (ats_provider, ats_job_key)
  WHERE ats_job_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_job_postings_canonical_group
  ON job_postings (canonical_group_id);

CREATE INDEX IF NOT EXISTS idx_job_postings_blocked_dirs_gin
  ON job_postings USING GIN (blocked_directories);

CREATE INDEX IF NOT EXISTS idx_job_postings_violations_gin
  ON job_postings USING GIN (violations_json jsonb_path_ops);

-- 4. Idempotent upsert merging duplicate country-slot, cross-currency, and EN/FR postings
CREATE OR REPLACE FUNCTION upsert_canonical_job_posting(
  p_job_id                UUID,
  p_canonical_fingerprint TEXT,
  p_company_key           TEXT,
  p_company_raw           TEXT,
  p_company_clean         TEXT,
  p_company_stage         company_stage_class,
  p_company_employees     INTEGER,
  p_funding_raw           TEXT,
  p_funding_clean         TEXT,
  p_canonical_title       TEXT,
  p_title_raw             TEXT,
  p_title_clean           TEXT,
  p_matcha_url            TEXT,
  p_ats_provider          TEXT,
  p_ats_job_key           TEXT,
  p_apply_url             TEXT,
  p_claimed_regions       TEXT[],
  p_normalized_regions    TEXT[],
  p_blocked_directories   TEXT[],
  p_salary_raw            TEXT,
  p_months_of_experience  SMALLINT,
  p_employment_type       TEXT,
  p_language_code         TEXT,
  p_body_fingerprint      TEXT,
  p_gate_verdict          gate_verdict,
  p_signal_score          SMALLINT,
  p_violations_json       JSONB
) RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  v_group_id    UUID;
  v_is_primary  BOOLEAN := FALSE;
  v_salaries    TEXT[];
  v_apply_urls  TEXT[];
BEGIN
  v_salaries := CASE
    WHEN p_salary_raw IS NOT NULL AND length(trim(p_salary_raw)) > 0
      THEN ARRAY[trim(p_salary_raw)]
    ELSE '{}'::TEXT[]
  END;

  v_apply_urls := CASE
    WHEN p_apply_url IS NOT NULL AND length(trim(p_apply_url)) > 0
      THEN ARRAY[trim(p_apply_url)]
    ELSE '{}'::TEXT[]
  END;

  INSERT INTO canonical_job_groups (
    canonical_fingerprint,
    company_key,
    company_display,
    canonical_title,
    primary_job_id,
    merged_regions,
    merged_salaries,
    apply_urls,
    source_languages,
    posting_count,
    gate_verdict,
    signal_score
  ) VALUES (
    p_canonical_fingerprint,
    p_company_key,
    p_company_clean,
    p_canonical_title,
    p_job_id,
    COALESCE(p_normalized_regions, '{}'::TEXT[]),
    v_salaries,
    v_apply_urls,
    ARRAY[COALESCE(NULLIF(trim(p_language_code), ''), 'en')],
    1,
    p_gate_verdict,
    p_signal_score
  )
  ON CONFLICT (canonical_fingerprint) DO UPDATE SET
    merged_regions = (
      SELECT COALESCE(ARRAY_AGG(DISTINCT r ORDER BY r), '{}'::TEXT[])
      FROM unnest(canonical_job_groups.merged_regions || EXCLUDED.merged_regions) AS r
      WHERE r IS NOT NULL AND length(trim(r)) > 0
    ),
    merged_salaries = (
      SELECT COALESCE(ARRAY_AGG(DISTINCT s ORDER BY s), '{}'::TEXT[])
      FROM unnest(canonical_job_groups.merged_salaries || EXCLUDED.merged_salaries) AS s
      WHERE s IS NOT NULL AND length(trim(s)) > 0
    ),
    apply_urls = (
      SELECT COALESCE(ARRAY_AGG(DISTINCT u ORDER BY u), '{}'::TEXT[])
      FROM unnest(canonical_job_groups.apply_urls || EXCLUDED.apply_urls) AS u
      WHERE u IS NOT NULL AND length(trim(u)) > 0
    ),
    source_languages = (
      SELECT COALESCE(ARRAY_AGG(DISTINCT l ORDER BY l), ARRAY['en']::TEXT[])
      FROM unnest(canonical_job_groups.source_languages || EXCLUDED.source_languages) AS l
      WHERE l IS NOT NULL AND length(trim(l)) > 0
    ),
    posting_count = canonical_job_groups.posting_count + 1,
    gate_verdict = CASE
      WHEN canonical_job_groups.gate_verdict = 'reject' OR EXCLUDED.gate_verdict = 'reject' THEN 'reject'::gate_verdict
      WHEN canonical_job_groups.gate_verdict = 'quarantine' OR EXCLUDED.gate_verdict = 'quarantine' THEN 'quarantine'::gate_verdict
      WHEN canonical_job_groups.gate_verdict = 'rewrite_and_pass' OR EXCLUDED.gate_verdict = 'rewrite_and_pass' THEN 'rewrite_and_pass'::gate_verdict
      ELSE 'pass'::gate_verdict
    END,
    signal_score = LEAST(canonical_job_groups.signal_score, EXCLUDED.signal_score),
    updated_at = NOW()
  RETURNING id, (primary_job_id = p_job_id) INTO v_group_id, v_is_primary;

  INSERT INTO job_postings (
    id,
    canonical_group_id,
    matcha_url,
    ats_provider,
    ats_job_key,
    apply_url,
    company_raw,
    company_clean,
    company_stage,
    company_employees,
    funding_raw,
    funding_clean,
    title_raw,
    title_clean,
    claimed_regions,
    normalized_regions,
    blocked_directories,
    months_of_experience,
    employment_type,
    language_code,
    body_fingerprint,
    gate_verdict,
    signal_score,
    violations_json,
    is_canonical_primary
  ) VALUES (
    p_job_id,
    v_group_id,
    p_matcha_url,
    COALESCE(NULLIF(p_ats_provider, ''), 'generic'),
    p_ats_job_key,
    p_apply_url,
    p_company_raw,
    p_company_clean,
    p_company_stage,
    p_company_employees,
    p_funding_raw,
    p_funding_clean,
    p_title_raw,
    p_title_clean,
    COALESCE(p_claimed_regions, '{}'::TEXT[]),
    COALESCE(p_normalized_regions, '{}'::TEXT[]),
    COALESCE(p_blocked_directories, '{}'::TEXT[]),
    p_months_of_experience,
    COALESCE(NULLIF(p_employment_type, ''), 'FULL TIME'),
    COALESCE(NULLIF(p_language_code, ''), 'en'),
    p_body_fingerprint,
    p_gate_verdict,
    p_signal_score,
    COALESCE(p_violations_json, '[]'::JSONB),
    v_is_primary
  )
  ON CONFLICT (id) DO UPDATE SET
    canonical_group_id   = EXCLUDED.canonical_group_id,
    company_clean        = EXCLUDED.company_clean,
    company_stage        = EXCLUDED.company_stage,
    funding_clean        = EXCLUDED.funding_clean,
    title_clean          = EXCLUDED.title_clean,
    normalized_regions   = EXCLUDED.normalized_regions,
    blocked_directories  = EXCLUDED.blocked_directories,
    gate_verdict         = EXCLUDED.gate_verdict,
    signal_score         = EXCLUDED.signal_score,
    violations_json      = EXCLUDED.violations_json,
    updated_at           = NOW();

  RETURN v_group_id;
END;
$$;

-- 5. Directory-safe read view enforcing canonical uniqueness and zero-leak eligibility
CREATE OR REPLACE VIEW v_directory_eligible_jobs AS
SELECT
  g.id AS canonical_group_id,
  p.id AS primary_job_id,
  p.matcha_url,
  g.company_display AS company,
  p.company_stage,
  p.company_employees,
  p.funding_clean AS funding,
  p.title_clean AS title,
  g.merged_regions AS regions,
  g.merged_salaries AS salaries,
  g.apply_urls,
  g.posting_count AS collapsed_postings,
  p.months_of_experience,
  p.employment_type,
  p.blocked_directories,
  g.gate_verdict,
  g.signal_score,
  g.updated_at
FROM canonical_job_groups g
JOIN job_postings p
  ON p.canonical_group_id = g.id
 AND p.is_canonical_primary = TRUE
WHERE g.gate_verdict IN ('pass', 'rewrite_and_pass')
  AND p.company_stage IN ('startup', 'unknown');

COMMIT;`;

export const ONBOARDING_PATCH_DIFF = `diff --git a/app/_components/OnboardingChat.tsx b/app/_components/OnboardingChat.tsx
index 4b91e02..c8a47f1 100644
--- a/app/_components/OnboardingChat.tsx
+++ b/app/_components/OnboardingChat.tsx
@@ -42,18 +42,35 @@ const SINGLE_PROMPT_LABELS: Record<string, string> = {
   [QUESTIONS.salary]: "Salary",
   [QUESTIONS.experience]: "Experience",
 };
+
+type OnboardingField = "role" | "level" | "country" | "salary" | "experience";
+
+function resolvePendingFields(
+  assistantMessage: string,
+  missingFromApi?: OnboardingField[]
+): OnboardingField[] {
+  if (missingFromApi && missingFromApi.length > 0) {
+    return missingFromApi;
+  }
+  const fields: OnboardingField[] = [];
+  if (/role are you looking for/i.test(assistantMessage)) fields.push("role");
+  if (/level are you targeting/i.test(assistantMessage)) fields.push("level");
+  if (/where are you based|authorized to work/i.test(assistantMessage)) fields.push("country");
+  if (/yearly pay|salary|compensation/i.test(assistantMessage)) fields.push("salary");
+  if (/past experience/i.test(assistantMessage)) fields.push("experience");
+  return fields;
+}
 
 // Live bundle (page-9df061a3607c3217.js, module 2811) accumulated preferences by
 // keying SINGLE_PROMPT_LABELS[lastAssistantMessage]. Whenever 2+ fields were missing
 // ("Cool, quick questions:\\n\\n- ..."), m[u] evaluated to undefined and dropped labels.
-function appendPreferenceTurn(
-  acc: string[],
-  lastAssistantMessage: string,
-  userReply: string
-) {
-  const label = SINGLE_PROMPT_LABELS[lastAssistantMessage];
-  acc.push(label ? \`\${label}: \${userReply}\` : userReply);
+function appendPreferenceTurn(
+  acc: string[],
+  lastAssistantMessage: string,
+  userReply: string,
+  missingFromApi?: OnboardingField[]
+) {
+  const fields = resolvePendingFields(lastAssistantMessage, missingFromApi);
+  const label =
+    fields.length > 0
+      ? fields.map((f) => f[0].toUpperCase() + f.slice(1)).join(" + ")
+      : SINGLE_PROMPT_LABELS[lastAssistantMessage] ?? "Initial Query";
+  acc.push(\`\${label}: \${userReply.trim()}\`);
 }
diff --git a/app/jobs/_components/DirectoryJobList.tsx b/app/jobs/_components/DirectoryJobList.tsx
index 8e2a11c..19f43b0 100644
--- a/app/jobs/_components/DirectoryJobList.tsx
+++ b/app/jobs/_components/DirectoryJobList.tsx
@@ -18,9 +18,12 @@ export function DirectoryJobList({
   unlockedJobs,
   blurredJobs,
 }: DirectoryJobListProps) {
-  // BUG: subtracted only unlockedJobs.length instead of all rendered cards,
-  // causing +2 overcount on every /jobs/* page (+30 vs +28, +31 vs +29, +543 vs +541, +4 vs +2).
-  const remainingCount = Math.max(0, totalCount - unlockedJobs.length);
+  const renderedCount = unlockedJobs.length + blurredJobs.length;
+  const remainingCount = Math.max(0, totalCount - renderedCount);
 
   return (
     <section aria-label="Directory listings">
diff --git a/app/jobs/_components/RegionFilterBar.tsx b/app/jobs/_components/RegionFilterBar.tsx
index 2d7c09a..a5f1e88 100644
--- a/app/jobs/_components/RegionFilterBar.tsx
+++ b/app/jobs/_components/RegionFilterBar.tsx
@@ -14,7 +14,7 @@ const REGION_CHIPS = [
   { label: "UK", slug: "uk" },
   { label: "Canada", slug: "ca" },
   { label: "Worldwide", slug: "worldwide" },
-  { label: "India", slug: "india", overrideHref: "/jobs/india" },
+  { label: "India", slug: "india" },
   { label: "Brazil", slug: "brazil" },
   { label: "Portugal", slug: "portugal" },
   { label: "Spain", slug: "spain" },
@@ -24,7 +24,7 @@ export function RegionFilterBar({ roleSlug }: { roleSlug?: string }) {
   return (
     <nav aria-label="By region">
       {REGION_CHIPS.map((chip) => {
-        const href = chip.overrideHref ?? (roleSlug ? \`/jobs/\${roleSlug}/\${chip.slug}\` : \`/jobs/\${chip.slug}\`);
+        const href = roleSlug ? \`/jobs/\${roleSlug}/\${chip.slug}\` : \`/jobs/\${chip.slug}\`;
         return (
           <a key={chip.slug} href={href}>
             {chip.label}
diff --git a/app/globals.css b/app/globals.css
index 71a30ef..d904b12 100644
--- a/app/globals.css
+++ b/app/globals.css
@@ -11,7 +11,8 @@
 .bg-noise-overlay {
   pointer-events: none;
   opacity: 0.035;
-  /* Fails with net::ERR_BLOCKED_BY_ORB on every page load */
-  background-image: url("https://zed.dev/_next/static/media/noise.0e24d0e5.png");
+  /* Self-hosted inline SVG noise data URI (zero cross-origin ORB failure) */
+  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
 }
diff --git a/app/_components/TestimonialTicker.tsx b/app/_components/TestimonialTicker.tsx
index 9012de4..7c410ab 100644
--- a/app/_components/TestimonialTicker.tsx
+++ b/app/_components/TestimonialTicker.tsx
@@ -5,6 +5,6 @@ export const TESTIMONIALS = [
   {
     author: "Alex",
-    quote: "I was loosly open to switch roles and found my next team in a week.",
+    quote: "I was loosely open to switch roles and found my next team in a week.",
   },
 ];`;
