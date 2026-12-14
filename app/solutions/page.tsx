import type { Metadata } from 'next';
import { OfferingsPage } from '@/components/OfferingsPage';
import { SOLUTIONS } from '@/lib/offerings';

export const metadata: Metadata = {
  title: 'Solutions',
  description: 'GenAI Sprout solutions for students and families, builders, creators, small teams and communities.',
};

export default function SolutionsPage() {
  return (
    <OfferingsPage
      eyebrow="GenAI Sprout Solutions"
      title="Solutions for Every Learner and Builder"
      intro="One platform, many journeys. Whether you are a parent learning with your kid, an engineer levelling up, or a creator publishing daily — there is a sprout-sized path for you."
      items={SOLUTIONS}
    />
  );
}
