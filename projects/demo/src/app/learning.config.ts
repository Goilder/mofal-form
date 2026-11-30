import type { LearningConfig } from 'mofal-form/learning';

export const demoLearning = {
  saveProgress: true,
  storageKey: 'mofal-demo',
  labels: { title: 'Form tour' },
  tours: [
    {
      id: 'contact-form',
      version: 1,
      steps: [
        {
          id: 'name',
          anchor: 'contact-name',
          title: 'Start with your name',
          content: 'Enter the name you want us to use when replying.',
        },
        {
          id: 'email',
          anchor: 'contact-email',
          title: 'Add your email',
          content: 'Use an address you can receive replies at. The form checks the email format.',
        },
        {
          id: 'message',
          anchor: 'contact-message',
          title: 'Describe your project',
          content: 'Tell us what you need and add a deadline if you have one.',
        },
        {
          id: 'submit',
          anchor: 'contact-submit',
          title: 'Send your message',
          content:
            'Sending validates the required fields. This demo handles the submission locally.',
        },
      ],
    },
  ],
} satisfies LearningConfig;
