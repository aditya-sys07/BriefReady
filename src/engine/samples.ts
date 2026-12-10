import { ProjectType } from './types';

export interface SampleRequest {
  id: string;
  label: string;
  shortDesc: string;
  projectType: ProjectType;
  text: string;
}

export const WORKED_EXAMPLE_TEXT = 'Build a modern website quickly.';

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: 'sample-worked',
    label: 'Build a modern website quickly.',
    shortDesc: 'Vague 1-liner worked example',
    projectType: 'website',
    text: WORKED_EXAMPLE_TEXT,
  },
  {
    id: 'sample-partial',
    label: 'Partial-scope brief',
    shortDesc: '5-page clinic site, ₹60k, May deadline',
    projectType: 'website',
    text: 'We need a 5-page marketing website for our dental clinic by 15 May 2026. Pages: Home, Services, Doctors, Pricing, and Contact with an appointment booking form and WhatsApp button. Budget is around ₹60,000. We will provide doctor photos and clinic details, and want it to look clean and trustworthy. Maybe add a blog later if possible.',
  },
  {
    id: 'sample-hinglish',
    label: 'Hinglish WhatsApp DM',
    shortDesc: 'Bhai ek simple sa website chahiye jaldi...',
    projectType: 'website',
    text: 'Bhai ek simple sa website chahiye jaldi, thoda modern ho, budget friendly. Business ke liye chahiye, contact form aur gallery dal dena.',
  },
  {
    id: 'sample-exclusion',
    label: 'No blog or payments · 2 revisions',
    shortDesc: 'We do not need a blog or payments. Just a simple logo, no more than 2 revisions.',
    projectType: 'website',
    text: 'We do not need a blog or payments. Just a simple logo, no more than 2 revisions.',
  },
];
