import type { Metadata } from 'next';
import { OfferingsPage } from '@/components/OfferingsPage';
import { PRODUCTS } from '@/lib/offerings';

export const metadata: Metadata = {
  title: 'Products',
  description: 'Apps and products built and running at GenAI Sprout — database labs, content studios, AI agents and utilities.',
};

export default function ProductsPage() {
  return (
    <OfferingsPage
      eyebrow="GenAI Sprout Products"
      title="Products We Build and Run"
      intro="Every product below started as a real need on our own home server. Learning products are open to learners today; utility products stay private and local until they are ready to share safely."
      items={PRODUCTS}
    />
  );
}
