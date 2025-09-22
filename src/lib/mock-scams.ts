export const MOCK_MESSAGES = [
  {
    id: '8',
    title: 'Crypto Investment Opportunity',
    sender: 'Maria on WhatsApp',
    source: 'whatsapp',
    content: 'Hi! I made a fortune with this new crypto. You can too! Just sign up on this platform and deposit some funds to get started, you wont regret it! Link: https://super-crypto-gains.net',
    isScam: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  },
  {
    id: '7',
    title: 'Unusual Login Attempt',
    sender: '@yoursocialapp_support',
    source: 'social-media',
    content: 'We noticed a login to your account from a new device. If this wasn\'t you, please secure your account here: http://yoursocialapp-support.co/security-check',
    isScam: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: '1',
    title: 'Urgent: Account Suspension',
    sender: 'support@yourbank-security.com',
    source: 'email',
    content:
      'We have detected suspicious activity on your account. To prevent suspension, please verify your identity immediately by clicking here: http://yourbank-security-verify.xyz/login',
    isScam: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
  {
    id: '2',
    title: 'Package Delivery Notification',
    sender: '+1 (555) 123-4567',
    source: 'sms',
    content:
      'FedEx: Your package with tracking #28345 is pending. Please confirm your address for delivery: https://fedex-tracking-updates.io',
    isScam: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: '3',
    title: 'Weekly Project Update',
    sender: 'colleague@work.com',
    source: 'email',
    content:
      'Hi team, just a reminder about our weekly sync tomorrow at 10 AM. The agenda is attached. Please review it beforehand. Thanks!',
    isScam: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: '4',
    title: 'You Have Won a Lottery!',
    sender: 'lottery-winner@megamillions.org',
    source: 'email',
    content:
      'CONGRATULATIONS! You have been selected as the winner of our $50,000,000 jackpot. To claim your prize, please send a $500 processing fee via wire transfer and provide your personal details.',
    isScam: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: '5',
    title: 'Family Dinner',
    sender: 'Mom',
    source: 'sms',
    content: 'Hey, are you free for dinner this Friday? Let me know!',
    isScam: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
  {
    id: '6',
    title: 'Job Offer: Remote Position',
    sender: 'recruiter@techcorp.dev',
    source: 'email',
    content:
      'Hello, we were impressed by your profile on LinkedIn and would like to offer you a remote Data Analyst position with a starting salary of $120,000/year. To proceed, please purchase your work equipment through our designated vendor link: http://techcorp-equipment-portal.com',
    isScam: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },
];
