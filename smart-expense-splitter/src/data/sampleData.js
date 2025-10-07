export const members = [
  { id: 'raj', name: 'Raj', upiId: 'raj@upi', karma: 12 },
  { id: 'anika', name: 'Anika', upiId: 'anika@upi', karma: 20 },
  { id: 'zoya', name: 'Zoya', upiId: 'zoya@upi', karma: 8 },
  { id: 'arjun', name: 'Arjun', upiId: 'arjun@upi', karma: 5 },
];

export const initialExpenses = [
  {
    id: 'e1',
    title: 'Pizza Night',
    amount: 1200,
    paidBy: 'raj',
    participants: ['raj', 'anika', 'zoya', 'arjun'],
    splitType: 'equal',
    splits: {},
    category: 'Food',
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'e2',
    title: 'Uber Ride',
    amount: 350,
    paidBy: 'anika',
    participants: ['raj', 'anika'],
    splitType: 'percent',
    splits: { raj: 60, anika: 40 },
    category: 'Travel',
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'e3',
    title: 'Chai Run',
    amount: 200,
    paidBy: 'zoya',
    participants: ['zoya', 'arjun', 'raj', 'anika'],
    splitType: 'custom',
    splits: { zoya: 40, arjun: 40, raj: 60, anika: 60 },
    category: 'Beverage',
    createdAt: Date.now() - 86400000,
  },
];
