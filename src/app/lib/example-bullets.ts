/**
 * Example bullet points by role, written for this project. Each starts with an action
 * verb and has [brackets] for the user's own facts; the resume checker flags any
 * brackets left in.
 */
export const EXAMPLE_BULLETS: Record<string, string[]> = {
  "Software engineer": [
    "Built [feature] used by [number] customers, cutting [task] time by [X]%",
    "Reduced page load time from [X] s to [Y] s by [caching, code splitting, …]",
    "Led the migration of [system] to [technology] with no downtime",
    "Raised automated test coverage from [X]% to [Y]%, cutting production bugs by [Z]%",
    "Automated [manual process], saving the team [X] hours a week",
    "Mentored [number] junior developers through code reviews and pairing",
  ],
  "Web developer (Shopify, WordPress)": [
    "Built [number] Shopify and WordPress sites from design to launch, on time and on budget",
    "Customized themes with [Liquid, PHP], adding [feature] that lifted conversion by [X]%",
    "Improved Core Web Vitals, raising PageSpeed scores from [X] to [Y]",
    "Integrated [payment, shipping, email] apps and set up tracking for [metric]",
    "Trained clients to update content themselves, cutting support requests by [X]%",
  ],
  "Customer service": [
    "Resolved an average of [number] customer requests a day by phone, chat and email",
    "Kept a customer satisfaction score of [X]% across [number] reviews",
    "Cut average response time from [X] to [Y] hours by writing reply templates",
    "Trained [number] new team members on [system] and service standards",
    "Followed up on [number] complaints a month, winning back [X]% as repeat customers",
  ],
  Sales: [
    "Beat the quarterly sales target by [X]%, closing $[amount] in new business",
    "Built a pipeline of [number] qualified leads through outreach and referrals",
    "Grew revenue from key accounts by [X]% year over year",
    "Negotiated contracts worth $[amount] with [type of clients]",
    "Ranked #[X] of [Y] reps in [region or team] in [year]",
  ],
  Marketing: [
    "Grew organic traffic by [X]% in [months] through SEO and content",
    "Ran paid campaigns on a $[amount] budget at a [X]x return on ad spend",
    "Grew the email list from [X] to [Y] subscribers and raised open rates to [Z]%",
    "Launched [number] campaigns across social, email and web for [product]",
    "Set up dashboards the team used to track [metric] every week",
  ],
  "Project manager": [
    "Delivered [number] projects worth $[amount] on time and within budget",
    "Coordinated a team of [number] across [departments or countries]",
    "Cut delivery time by [X]% by introducing [Agile, Kanban, a new process]",
    "Tracked risks and dependencies for [project], keeping it on schedule",
    "Reported progress to [stakeholders] in weekly status updates",
  ],
  "Data analyst": [
    "Built dashboards in [tool] that [number] managers use for weekly decisions",
    "Analyzed [data] to find [insight], saving $[amount] a year",
    "Automated reporting with [SQL, Python], saving [X] hours a week",
    "Combined data from [number] sources into one reporting model",
    "Ran A/B tests that lifted [metric] by [X]%",
  ],
  "Teacher, education": [
    "Taught [subject] to [number] students in [grades]",
    "Raised average test scores by [X]% through [method]",
    "Designed [number] lesson plans and assessments aligned with [curriculum]",
    "Kept parents informed of progress through [method]",
    "Led [club or activity] with [number] students",
  ],
  "Nurse, healthcare": [
    "Cared for [number] patients per shift in a [type] unit",
    "Administered medication and monitored vital signs with no errors over [period]",
    "Taught patients and families how to manage [condition or care plan]",
    "Trained [number] new staff on [procedures or system]",
    "Documented care accurately in [EHR system]",
  ],
  "Administrative assistant": [
    "Managed calendars, travel and meetings for [number] executives",
    "Processed [number] invoices a month with [X]% accuracy",
    "Organized [event] for [number] attendees within budget",
    "Set up a filing system that cut document search time by [X]%",
    "Answered and routed [number] calls and emails a day",
  ],
  "Retail, hospitality": [
    "Served [number] customers per shift in a busy [store or restaurant]",
    "Beat sales targets by [X]% by recommending [products]",
    "Processed $[amount] in daily cash and card payments with no discrepancies",
    "Kept stock and displays organized, improving [metric]",
    "Trained [number] new hires on [procedures]",
  ],
  "Student, internship": [
    "Completed [project] for [course or company] and presented it to [audience]",
    "Built [project] with [tools], used by [number] people",
    "Supported the [team] team with [tasks] during a [length] internship",
    "Led a team of [number] students in [competition or project], placing [result]",
    "Balanced [hours] hours of work a week with full-time study",
  ],
};

export const ROLES = Object.keys(EXAMPLE_BULLETS);

// Job-title keywords -> role, checked in order
const ROLE_KEYWORDS: [RegExp, string][] = [
  [/shopify|wordpress|web dev|front.?end|webmaster/i, "Web developer (Shopify, WordPress)"],
  [/software|engineer|developer|programmer|devops|back.?end|full.?stack/i, "Software engineer"],
  [/data|analyst|analytics|bi\b/i, "Data analyst"],
  [/sales|account exec|business develop/i, "Sales"],
  [/market|seo|content|social media|growth/i, "Marketing"],
  [/project|program|product manager|scrum/i, "Project manager"],
  [/support|customer|service|call center|helpdesk|help desk/i, "Customer service"],
  [/teach|tutor|instructor|professor|educat/i, "Teacher, education"],
  [/nurse|nursing|medical|health|care\b|caregiver|clinic/i, "Nurse, healthcare"],
  [/admin|assistant|secretary|reception|office/i, "Administrative assistant"],
  [/retail|cashier|store|barista|server|waiter|waitress|hospitality|hotel|restaurant/i, "Retail, hospitality"],
  [/intern|student|trainee|graduate/i, "Student, internship"],
];

export const guessRole = (jobTitle: string) =>
  ROLE_KEYWORDS.find(([pattern]) => pattern.test(jobTitle))?.[1] ?? ROLES[0];

export const PLACEHOLDER = /\[[^\]]*\]/;
