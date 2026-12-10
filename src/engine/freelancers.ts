import { PROJECT_TYPE_LABELS, ProjectType } from './types';

export type BudgetBand =
  | 'under_25k'
  | '25k_75k'
  | '75k_2l'
  | 'above_2l'
  | 'not_sure';

export type UrgencyPref =
  | 'urgent_1_2w'
  | 'standard_3_6w'
  | 'flexible_2m_plus'
  | 'not_sure';

export type LanguagePref =
  | 'English'
  | 'Hindi'
  | 'Hinglish'
  | 'Other'
  | 'not_sure';

export type ExperiencePref =
  | 'emerging'
  | 'mid_level'
  | 'senior'
  | 'not_sure';

export type WorkingStylePref =
  | 'async_first'
  | 'weekly_calls'
  | 'frequent_calls'
  | 'not_sure';

export interface SurveyAnswers {
  projectNeed: string;
  projectType: ProjectType | 'not_sure';
  skills: string[];
  budgetBand: BudgetBand;
  urgency: UrgencyPref;
  language: LanguagePref;
  experience: ExperiencePref;
  workingStyle: WorkingStylePref;
}

export interface SampleFreelancer {
  id: string;
  initials: string;
  name: string;
  specialty: string;
  projectTypes: ProjectType[];
  skills: string[];
  languages: Array<'English' | 'Hindi' | 'Hinglish' | 'Other'>;
  budgetBands: Array<Exclude<BudgetBand, 'not_sure'>>;
  typicalBudgetLabel: string;
  availability: string;
  urgencySupport: Array<Exclude<UrgencyPref, 'not_sure'>>;
  experience: Exclude<ExperiencePref, 'not_sure'>;
  experienceLabel: string;
  workingStyle: Exclude<WorkingStylePref, 'not_sure'>;
  workingStyleLabel: string;
  accentTint: 'sage' | 'peach' | 'butter' | 'sky';
}

export type MatchTier = 'Strong match' | 'Good match' | 'Partial match';

export interface FreelancerMatch {
  freelancer: SampleFreelancer;
  score: number;
  maxPossible: number;
  tier: MatchTier;
  whyMatched: string[];
}

export const DEMO_FREELANCER_BANNER =
  'Demo data — these are sample profiles, not real freelancers. In a live version this would connect to a real freelancer directory.';

export const BUDGET_LABELS: Record<BudgetBand, string> = {
  under_25k: 'Under ₹25k ($300)',
  '25k_75k': '₹25k – ₹75k ($300–$900)',
  '75k_2l': '₹75k – ₹2L ($900–$2.5k)',
  above_2l: '₹2L+ ($2.5k+)',
  not_sure: 'Not sure yet',
};

export const URGENCY_LABELS: Record<UrgencyPref, string> = {
  urgent_1_2w: 'Fast turnaround (1–2 weeks)',
  standard_3_6w: 'Steady pace (3–6 weeks)',
  flexible_2m_plus: 'Flexible (2+ months)',
  not_sure: 'Not sure yet',
};

export const EXPERIENCE_LABELS: Record<ExperiencePref, string> = {
  emerging: 'Early-career / Budget-conscious',
  mid_level: 'Independent mid-level (3–6 yrs)',
  senior: 'Senior specialist (7+ yrs)',
  not_sure: 'Not sure yet',
};

export const WORKING_STYLE_LABELS: Record<WorkingStylePref, string> = {
  async_first: 'Async-first (written updates & Looms)',
  weekly_calls: 'Balanced (weekly check-in call)',
  frequent_calls: 'High-touch (frequent quick calls)',
  not_sure: 'Not sure yet',
};

export const SURVEY_SKILL_OPTIONS: string[] = [
  'Web Design & UI',
  'React / Frontend',
  'WordPress / Webflow',
  'E-commerce / Shopify',
  'iOS / Android App',
  'Brand Identity & Logo',
  'Copywriting & SEO',
  'Booking & Forms Setup',
];

/**
 * 14 clearly fictional sample freelancer profiles.
 * No ratings, no review counts, no testimonials.
 */
export const SAMPLE_FREELANCERS: SampleFreelancer[] = [
  {
    id: 'sf-1',
    initials: 'AS',
    name: 'Aarav Sampleton',
    specialty: 'Small-business marketing websites & landing pages',
    projectTypes: ['website', 'general'],
    skills: ['Web Design & UI', 'React / Frontend', 'Booking & Forms Setup'],
    languages: ['English', 'Hindi', 'Hinglish'],
    budgetBands: ['25k_75k', '75k_2l'],
    typicalBudgetLabel: '₹30k – ₹90k',
    availability: 'Available within 1 week',
    urgencySupport: ['urgent_1_2w', 'standard_3_6w'],
    experience: 'mid_level',
    experienceLabel: 'Mid-level (4+ yrs)',
    workingStyle: 'async_first',
    workingStyleLabel: 'Async-first updates',
    accentTint: 'sage',
  },
  {
    id: 'sf-2',
    initials: 'MP',
    name: 'Meera Placeholder',
    specialty: 'Webflow & WordPress studio sites for clinics and service firms',
    projectTypes: ['website'],
    skills: ['WordPress / Webflow', 'Web Design & UI', 'Booking & Forms Setup'],
    languages: ['English', 'Hinglish'],
    budgetBands: ['25k_75k', '75k_2l'],
    typicalBudgetLabel: '₹35k – ₹1.1L',
    availability: 'Next opening in 10 days',
    urgencySupport: ['standard_3_6w', 'flexible_2m_plus'],
    experience: 'senior',
    experienceLabel: 'Senior (7+ yrs)',
    workingStyle: 'weekly_calls',
    workingStyleLabel: 'Weekly check-in calls',
    accentTint: 'peach',
  },
  {
    id: 'sf-3',
    initials: 'RD',
    name: 'Rohan Demo-Desai',
    specialty: 'Fast launch websites & WhatsApp-friendly small business setups',
    projectTypes: ['website', 'general'],
    skills: ['WordPress / Webflow', 'Booking & Forms Setup', 'E-commerce / Shopify'],
    languages: ['Hindi', 'Hinglish', 'English'],
    budgetBands: ['under_25k', '25k_75k'],
    typicalBudgetLabel: '₹15k – ₹45k',
    availability: 'Available this week',
    urgencySupport: ['urgent_1_2w', 'standard_3_6w'],
    experience: 'emerging',
    experienceLabel: 'Early-career (2 yrs)',
    workingStyle: 'frequent_calls',
    workingStyleLabel: 'Frequent quick calls',
    accentTint: 'butter',
  },
  {
    id: 'sf-4',
    initials: 'PM',
    name: 'Priya Mockley',
    specialty: 'Product UI & React web apps for startups',
    projectTypes: ['website', 'mobile_app'],
    skills: ['React / Frontend', 'Web Design & UI', 'iOS / Android App'],
    languages: ['English'],
    budgetBands: ['75k_2l', 'above_2l'],
    typicalBudgetLabel: '₹1L – ₹3L',
    availability: 'Available in 2 weeks',
    urgencySupport: ['standard_3_6w', 'flexible_2m_plus'],
    experience: 'senior',
    experienceLabel: 'Senior (8+ yrs)',
    workingStyle: 'async_first',
    workingStyleLabel: 'Async-first updates',
    accentTint: 'sky',
  },
  {
    id: 'sf-5',
    initials: 'KF',
    name: 'Kabir Fictionwala',
    specialty: 'Cross-platform Flutter & React Native mobile apps',
    projectTypes: ['mobile_app'],
    skills: ['iOS / Android App', 'React / Frontend', 'Booking & Forms Setup'],
    languages: ['English', 'Hindi', 'Hinglish'],
    budgetBands: ['75k_2l', 'above_2l'],
    typicalBudgetLabel: '₹90k – ₹2.5L',
    availability: 'Available in 2 weeks',
    urgencySupport: ['standard_3_6w', 'flexible_2m_plus'],
    experience: 'mid_level',
    experienceLabel: 'Mid-level (5 yrs)',
    workingStyle: 'weekly_calls',
    workingStyleLabel: 'Weekly check-in calls',
    accentTint: 'sage',
  },
  {
    id: 'sf-6',
    initials: 'NE',
    name: 'Neha Exampleton',
    specialty: 'Brand identity, logos & visual design systems',
    projectTypes: ['design_branding', 'website'],
    skills: ['Brand Identity & Logo', 'Web Design & UI'],
    languages: ['English', 'Hinglish'],
    budgetBands: ['25k_75k', '75k_2l'],
    typicalBudgetLabel: '₹30k – ₹85k',
    availability: 'Available next week',
    urgencySupport: ['urgent_1_2w', 'standard_3_6w'],
    experience: 'mid_level',
    experienceLabel: 'Mid-level (5 yrs)',
    workingStyle: 'weekly_calls',
    workingStyleLabel: 'Weekly check-in calls',
    accentTint: 'peach',
  },
  {
    id: 'sf-7',
    initials: 'DT',
    name: 'Dev Template-Rao',
    specialty: 'Shopify storefronts & Indian payment integrations',
    projectTypes: ['website'],
    skills: ['E-commerce / Shopify', 'WordPress / Webflow', 'Booking & Forms Setup'],
    languages: ['English', 'Hindi', 'Hinglish'],
    budgetBands: ['25k_75k', '75k_2l'],
    typicalBudgetLabel: '₹35k – ₹1.2L',
    availability: 'Available this week',
    urgencySupport: ['urgent_1_2w', 'standard_3_6w'],
    experience: 'mid_level',
    experienceLabel: 'Mid-level (4 yrs)',
    workingStyle: 'frequent_calls',
    workingStyleLabel: 'Frequent quick calls',
    accentTint: 'butter',
  },
  {
    id: 'sf-8',
    initials: 'SP',
    name: 'Sana Proto-Khan',
    specialty: 'Website copywriting, brand messaging & SEO pages',
    projectTypes: ['content_copy', 'general'],
    skills: ['Copywriting & SEO'],
    languages: ['English', 'Hindi', 'Hinglish'],
    budgetBands: ['under_25k', '25k_75k'],
    typicalBudgetLabel: '₹15k – ₹50k',
    availability: 'Available within 4 days',
    urgencySupport: ['urgent_1_2w', 'standard_3_6w', 'flexible_2m_plus'],
    experience: 'mid_level',
    experienceLabel: 'Mid-level (5 yrs)',
    workingStyle: 'async_first',
    workingStyleLabel: 'Async-first updates',
    accentTint: 'sky',
  },
  {
    id: 'sf-9',
    initials: 'VD',
    name: 'Vikram Draftson',
    specialty: 'Senior iOS / Android architecture & MVP launches',
    projectTypes: ['mobile_app', 'general'],
    skills: ['iOS / Android App', 'React / Frontend'],
    languages: ['English', 'Hindi'],
    budgetBands: ['above_2l'],
    typicalBudgetLabel: '₹2.5L+',
    availability: 'Available next month',
    urgencySupport: ['flexible_2m_plus'],
    experience: 'senior',
    experienceLabel: 'Senior (9+ yrs)',
    workingStyle: 'async_first',
    workingStyleLabel: 'Async-first updates',
    accentTint: 'sage',
  },
  {
    id: 'sf-10',
    initials: 'AN',
    name: 'Ananya Sample-Nair',
    specialty: 'Editorial brand systems, packaging & visual guidelines',
    projectTypes: ['design_branding'],
    skills: ['Brand Identity & Logo', 'Web Design & UI'],
    languages: ['English', 'Other'],
    budgetBands: ['75k_2l', 'above_2l'],
    typicalBudgetLabel: '₹80k – ₹2.2L',
    availability: 'Available in 2 weeks',
    urgencySupport: ['standard_3_6w', 'flexible_2m_plus'],
    experience: 'senior',
    experienceLabel: 'Senior (7+ yrs)',
    workingStyle: 'weekly_calls',
    workingStyleLabel: 'Weekly check-in calls',
    accentTint: 'peach',
  },
  {
    id: 'sf-11',
    initials: 'ZD',
    name: 'Zoya Dummy-Sheikh',
    specialty: 'Starter logos, pitch decks & social launch templates',
    projectTypes: ['design_branding', 'general'],
    skills: ['Brand Identity & Logo'],
    languages: ['Hindi', 'Hinglish', 'English'],
    budgetBands: ['under_25k', '25k_75k'],
    typicalBudgetLabel: '₹12k – ₹35k',
    availability: 'Available this week',
    urgencySupport: ['urgent_1_2w', 'standard_3_6w'],
    experience: 'emerging',
    experienceLabel: 'Early-career (2 yrs)',
    workingStyle: 'frequent_calls',
    workingStyleLabel: 'Frequent quick calls',
    accentTint: 'butter',
  },
  {
    id: 'sf-12',
    initials: 'LM',
    name: 'Liam Mockridge',
    specialty: 'B2B SaaS copy, case studies & product documentation',
    projectTypes: ['content_copy'],
    skills: ['Copywriting & SEO'],
    languages: ['English', 'Other'],
    budgetBands: ['75k_2l', 'above_2l'],
    typicalBudgetLabel: '₹75k – ₹2L',
    availability: 'Available next week',
    urgencySupport: ['standard_3_6w', 'flexible_2m_plus'],
    experience: 'senior',
    experienceLabel: 'Senior (8 yrs)',
    workingStyle: 'async_first',
    workingStyleLabel: 'Async-first updates',
    accentTint: 'sky',
  },
  {
    id: 'sf-13',
    initials: 'ED',
    name: 'Elena Draftwell',
    specialty: 'All-in-one founder websites (copy + design + build)',
    projectTypes: ['website', 'content_copy', 'design_branding'],
    skills: ['Web Design & UI', 'WordPress / Webflow', 'Copywriting & SEO'],
    languages: ['English', 'Other'],
    budgetBands: ['25k_75k', '75k_2l'],
    typicalBudgetLabel: '₹45k – ₹1.4L',
    availability: 'Available in 10 days',
    urgencySupport: ['standard_3_6w', 'flexible_2m_plus'],
    experience: 'mid_level',
    experienceLabel: 'Mid-level (6 yrs)',
    workingStyle: 'async_first',
    workingStyleLabel: 'Async-first updates',
    accentTint: 'sage',
  },
  {
    id: 'sf-14',
    initials: 'TM',
    name: 'Tariq Sample-Malik',
    specialty: 'Generalist web + automation freelancer for local businesses',
    projectTypes: ['website', 'general', 'mobile_app'],
    skills: ['React / Frontend', 'Booking & Forms Setup', 'E-commerce / Shopify'],
    languages: ['English', 'Hindi', 'Hinglish', 'Other'],
    budgetBands: ['under_25k', '25k_75k'],
    typicalBudgetLabel: '₹20k – ₹60k',
    availability: 'Available this week',
    urgencySupport: ['urgent_1_2w', 'standard_3_6w'],
    experience: 'mid_level',
    experienceLabel: 'Mid-level (4 yrs)',
    workingStyle: 'weekly_calls',
    workingStyleLabel: 'Weekly check-in calls',
    accentTint: 'peach',
  },
];

/**
 * Deterministic weighted matching across the sample freelancer roster.
 * Never outputs fake precise percentages — uses transparent criteria & Strong / Good / Partial labels.
 */
export function matchFreelancers(answers: SurveyAnswers): FreelancerMatch[] {
  const results: FreelancerMatch[] = SAMPLE_FREELANCERS.map((freelancer) => {
    let score = 0;
    let maxPossible = 0;
    const whyMatched: string[] = [];

    // 1. Project type fit (weight 3)
    if (answers.projectType !== 'not_sure') {
      maxPossible += 3;
      if (freelancer.projectTypes.includes(answers.projectType)) {
        score += 3;
        whyMatched.push(`Focuses on ${PROJECT_TYPE_LABELS[answers.projectType]} projects`);
      }
    }

    // 2. Skills overlap (weight up to 4)
    if (answers.skills.length > 0) {
      maxPossible += 4;
      const overlap = answers.skills.filter((s) => freelancer.skills.includes(s));
      if (overlap.length > 0) {
        const pts = Math.min(4, Math.ceil((overlap.length / answers.skills.length) * 4));
        score += pts;
        whyMatched.push(`Skills match: ${overlap.join(', ')}`);
      }
    }

    // 3. Budget fit (weight 3)
    if (answers.budgetBand !== 'not_sure') {
      maxPossible += 3;
      if (freelancer.budgetBands.includes(answers.budgetBand)) {
        score += 3;
        whyMatched.push(`Budget fit (${freelancer.typicalBudgetLabel})`);
      }
    }

    // 4. Language fit (weight 2)
    if (answers.language !== 'not_sure') {
      maxPossible += 2;
      if (freelancer.languages.includes(answers.language)) {
        score += 2;
        whyMatched.push(`Communicates in ${answers.language}`);
      }
    }

    // 5. Timeline / Urgency fit (weight 2)
    if (answers.urgency !== 'not_sure') {
      maxPossible += 2;
      if (freelancer.urgencySupport.includes(answers.urgency)) {
        score += 2;
        whyMatched.push(`Matches timeline (${freelancer.availability})`);
      }
    }

    // 6. Experience level fit (weight 1)
    if (answers.experience !== 'not_sure') {
      maxPossible += 1;
      if (freelancer.experience === answers.experience) {
        score += 1;
        whyMatched.push(`Experience fit (${freelancer.experienceLabel})`);
      }
    }

    // 7. Working style fit (weight 1)
    if (answers.workingStyle !== 'not_sure') {
      maxPossible += 1;
      if (freelancer.workingStyle === answers.workingStyle) {
        score += 1;
        whyMatched.push(`Working style (${freelancer.workingStyleLabel})`);
      }
    }

    const ratio = maxPossible > 0 ? score / maxPossible : 0.6;
    let tier: MatchTier = 'Partial match';
    if (maxPossible === 0) {
      tier = 'Good match';
      whyMatched.push('Generalist fit while preferences remain open');
    } else if (ratio >= 0.72) {
      tier = 'Strong match';
    } else if (ratio >= 0.45) {
      tier = 'Good match';
    }

    if (whyMatched.length === 0) {
      whyMatched.push('Broad generalist capability — confirm scope and budget directly');
    }

    return {
      freelancer,
      score,
      maxPossible,
      tier,
      whyMatched,
    };
  });

  return results
    .sort((a, b) => b.score - a.score || b.whyMatched.length - a.whyMatched.length)
    .slice(0, 4);
}

/**
 * Generates a plain-text intro message ready to copy to clipboard.
 * Never pretends to send a message over a network.
 */
export function buildFreelancerIntroMessage(
  freelancer: SampleFreelancer,
  answers: SurveyAnswers,
  options: {
    attachBrief: boolean;
    briefSummaryText?: string;
    questionsText?: string;
  }
): string {
  const need =
    answers.projectNeed.trim() ||
    (answers.projectType !== 'not_sure'
      ? `a ${PROJECT_TYPE_LABELS[answers.projectType].toLowerCase()} project`
      : 'an upcoming project');

  const lines: string[] = [
    `Hi ${freelancer.name.split(' ')[0]},`,
    '',
    `I am looking for help with ${need}.`,
  ];

  const prefs: string[] = [];
  if (answers.skills.length > 0) prefs.push(`Key skills: ${answers.skills.join(', ')}`);
  if (answers.budgetBand !== 'not_sure') prefs.push(`Rough budget: ${BUDGET_LABELS[answers.budgetBand]}`);
  if (answers.urgency !== 'not_sure') prefs.push(`Timeline: ${URGENCY_LABELS[answers.urgency]}`);
  if (answers.language !== 'not_sure') prefs.push(`Preferred language: ${answers.language}`);
  if (answers.workingStyle !== 'not_sure') prefs.push(`Working style: ${WORKING_STYLE_LABELS[answers.workingStyle]}`);

  if (prefs.length > 0) {
    lines.push('', ...prefs.map((p) => `- ${p}`));
  }

  lines.push(
    '',
    'Would you be available to review the scope and share your approach? (Note: sample message prepared via BriefReady.)'
  );

  if (options.attachBrief && options.briefSummaryText) {
    lines.push('', '---', '', options.briefSummaryText);
    if (options.questionsText) {
      lines.push('', '---', '', options.questionsText);
    }
  }

  return lines.join('\n');
}
