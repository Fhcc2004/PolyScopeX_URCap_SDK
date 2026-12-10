import { ApplicationNode } from '@universal-robots/contribution-api';

export interface PalletSetupNode extends ApplicationNode {
  type: string;
  version: string;
}
