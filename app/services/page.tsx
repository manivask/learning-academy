import type { Metadata } from 'next';
import { OfferingsPage } from '@/components/OfferingsPage';
import { SERVICES } from '@/lib/offerings';

export const metadata: Metadata = {
  title: 'Services',
  description: 'GenAI Sprout services — learning services, AI app building, home server setup, content automation and data solutions.',
};

export default function ServicesPage() {
  return (
    <OfferingsPage
      eyebrow="GenAI Sprout Services"
      title="Services, Starting With Learning"
      intro="We started by proving learning services — real courses paired with live apps. The same playbooks now extend into AI app building, home servers, content automation and data solutions."
      items={SERVICES}
    />
  );
}
