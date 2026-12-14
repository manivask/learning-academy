export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { startAgentWatcher } = await import('@/lib/agent');
    startAgentWatcher();
    const { startNewsletterScheduler } = await import('@/lib/newsletter-scheduler');
    startNewsletterScheduler();
  }
}
