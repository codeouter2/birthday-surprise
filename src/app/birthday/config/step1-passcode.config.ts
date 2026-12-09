export const STEP1_PASSCODE_CONFIG = {
  backgroundMusicUrl: '',
  birthdayPin: '100999', // 6-digit Birthday PIN (DDMMYY)
  correctPasscode: 'tulip', // Customize your secret code here
  defaultMode: 'pin' as 'pin' | 'passcode', // 'pin' or 'passcode'
  title: 'Secret Birthday Vault',
  subtitle: 'Enter your birthday PIN or secret code to unlock your surprise 💖',
  pinTabLabel: '🎂 6-Digit B’day PIN',
  secretCodeTabLabel: '🔐 Secret Code',
  pinHint: 'Enter your 6-digit birthday PIN (DDMMYY)',
  placeholder: 'Enter your secret code...',
  buttonText: 'Unlock My Surprise ✨',
  pinErrorMessage: 'Oops! That birthday PIN didn’t match. Try again, birthday girl! 🙈',
  errorMessage: 'Oops! That’s not the secret code. Try again, birthday girl! 🙈'
};
