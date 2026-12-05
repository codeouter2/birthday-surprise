export interface BalloonConfigItem {
  word: string;
  description: string;
  color: string;
  knotColor: string;
  threadColor?: string;
}

export const STEP3_BALLOONS_CONFIG = {
  title: 'Pop the Birthday Balloons!',
  subtitle: 'Tap each balloon rising up to reveal a sweet birthday word ✨',
  nextButtonText: 'Next Surprise for you 🌸',
  background: {
    startColor: '#e8f4ff',
    midColor: '#f5eeff',
    endColor: '#fff1f6'
  },
  balloons: [
    {
      word: 'Joyful',
      description: 'May every single day bring a big smile to your face.',
      color: '#ff3b7f',
      knotColor: '#b8144d',
      threadColor: '#d6336c'
    },
    {
      word: 'Radiant',
      description: 'Your warmth and kindness light up every room you enter.',
      color: '#5a67d8',
      knotColor: '#3730a3',
      threadColor: '#4c51bf'
    },
    {
      word: 'Graceful',
      description: 'So thoughtful, strong, and effortlessly special in every way.',
      color: '#f59e0b',
      knotColor: '#b45309',
      threadColor: '#d97706'
    },
    {
      word: 'Blessed',
      description: 'Wishing you endless happiness, peace, and dream moments ahead.',
      color: '#10b981',
      knotColor: '#047857',
      threadColor: '#059669'
    }
  ] as BalloonConfigItem[]
};