import { META_CONFIG } from './meta.config';
import { STEP1_PASSCODE_CONFIG } from './step1-passcode.config';
import { STEP2_GREETING_CONFIG } from './step2-greeting.config';
import { STEP3_BALLOONS_CONFIG } from './step3-balloons.config';
import { STEP4_BOUQUET_CONFIG } from './step4-bouquet.config';
import { STEP5_CAKE_CONFIG } from './step5-cake.config';
import { STEP6_MOMENTS_CONFIG } from './step6-moments.config';
import { STEP7_LETTER_CONFIG } from './step7-letter.config';
import { STEP8_PROPOSAL_CONFIG } from './step8-proposal.config';
import { STEP9_COUPONS_CONFIG } from './step9-coupons.config';
import { STEP10_GALLERY_CONFIG } from './step10-gallery.config';
import { STEP11_SCRATCH_CONFIG } from './step11-scratch.config';
import { STEP12_PUZZLE_CONFIG } from './step12-puzzle.config';

export const BIRTHDAY_CONFIG = {
  meta: META_CONFIG,
  audio: META_CONFIG.audio,
  mobileOverlay: META_CONFIG.mobileOverlay,
  step1Passcode: STEP1_PASSCODE_CONFIG,
  step2Greeting: STEP2_GREETING_CONFIG,
  step3Balloons: STEP3_BALLOONS_CONFIG,
  step4Bouquet: STEP4_BOUQUET_CONFIG,
  step5Cake: STEP5_CAKE_CONFIG,
  step6Moments: STEP6_MOMENTS_CONFIG,
  step7Letter: STEP7_LETTER_CONFIG,
  step8Proposal: STEP8_PROPOSAL_CONFIG,
  step9Coupons: STEP9_COUPONS_CONFIG,
  step10Gallery: STEP10_GALLERY_CONFIG,
  step11Scratch: STEP11_SCRATCH_CONFIG,
  step12Puzzle: STEP12_PUZZLE_CONFIG
};