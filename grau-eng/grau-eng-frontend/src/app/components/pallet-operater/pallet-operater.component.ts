import { ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import {
  OperatorScreen,
  OperatorScreenPresenter,
  OperatorScreenPresenterAPI,
  RobotSettings
} from '@universal-robots/contribution-api';

type BoxType = {
  key: string;
  label: string;
  width: number;
  height: number;
};

type SideId = 'left' | 'right';

type SideParams = {
  boxTypeKey: string;
  placedCount: number;
};

type OperatorScreenParams = {
  left?: Partial<SideParams>;
  right?: Partial<SideParams>;
  boxTypeKey?: string;
  placedCount?: number;
};

type PalletSideState = {
  id: SideId;
  label: string;
  selectedBoxTypeKey: string;
  boxWidth: number;
  boxHeight: number;
  placedCount: number;
  boxes: Array<{ x: number; y: number; placed: boolean }>;
};

@Component({
  templateUrl: './pallet-operater.component.html',
  styleUrls: ['./pallet-operater.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class PalletOperaterComponent implements OperatorScreenPresenter, OnChanges {
  @Input() operatorScreen?: OperatorScreen;
  @Input() robotSettings?: RobotSettings;
  @Input() presenterAPI?: OperatorScreenPresenterAPI;

  readonly palletWidth = 380;
  readonly palletHeight = 220;
  readonly gap = 5;

  readonly sidePanels: PalletSideState[] = [
    this.createSidePanel('left', 'Left pallet'),
    this.createSidePanel('right', 'Right pallet')
  ];

  private isHydrating = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.operatorScreen?.currentValue) {
      this.loadFromOperatorScreen();
    }
  }

  constructor() {
    this.sidePanels.forEach((side) => {
      this.onBoxTypeChange(side, side.selectedBoxTypeKey, false);
      this.setPlacedCount(side, side.placedCount, false);
    });
  }

  // Box Types
  readonly boxTypes: BoxType[] = [
    { key: 'small', label: 'Small (45x50)', width: 45, height: 50 },
    { key: 'medium', label: 'Medium (55x60)', width: 55, height: 60 },
    { key: 'large', label: 'Large (70x80)', width: 70, height: 80 }
  ];

  getTotalCount(side: PalletSideState): number {
    return side.boxes.length;
  }

  getProgressPercent(side: PalletSideState): number {
    const totalCount = this.getTotalCount(side);
    return totalCount > 0 ? (side.placedCount / totalCount) * 100 : 0;
  }

  setPlacedCount(side: PalletSideState, value: number, persist = true): void {
    const clamped = Math.max(0, Math.min(value, this.getTotalCount(side)));
    side.placedCount = clamped;
    this.generateBoxes(side);
    if (persist) {
      this.persistOperatorScreen();
    }
  }

  increasePlaced(side: PalletSideState): void {
    this.setPlacedCount(side, side.placedCount + 1);
  }

  decreasePlaced(side: PalletSideState): void {
    this.setPlacedCount(side, side.placedCount - 1);
  }

  onBoxTypeChange(side: PalletSideState, key: string, persist = true): void {
    side.selectedBoxTypeKey = key;
    const selected = this.boxTypes.find(t => t.key === key);
    if (!selected) {
      return;
    }

    side.boxWidth = selected.width;
    side.boxHeight = selected.height;
    this.generateBoxes(side);
    this.setPlacedCount(side, side.placedCount, false);
    if (persist) {
      this.persistOperatorScreen();
    }
  }

  private generateBoxes(side: PalletSideState): void {
    const startX = 30;
    const startY = 30;

    const cols = Math.floor(this.palletWidth / (side.boxWidth + this.gap));
    const rows = Math.floor(this.palletHeight / (side.boxHeight + this.gap));

    const generated: Array<{ x: number; y: number; placed: boolean }> = [];
    let index = 0;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        generated.push({
          x: startX + col * (side.boxWidth + this.gap),
          y: startY + row * (side.boxHeight + this.gap),
          placed: index < side.placedCount
        });
        index++;
      }
    }

    side.boxes = generated;
  }

  private loadFromOperatorScreen(): void {
    if (!this.operatorScreen) {
      return;
    }

    this.isHydrating = true;

    const params = this.operatorScreen.parameters as OperatorScreenParams | undefined;
    this.sidePanels.forEach((side) => {
      const sideParams = side.id === 'left' ? params?.left : params?.right;
      const fallbackBoxType = params?.boxTypeKey ?? 'medium';
      const fallbackPlacedCount = typeof params?.placedCount === 'number' ? params.placedCount : 10;
      const boxTypeKey = sideParams?.boxTypeKey ?? fallbackBoxType;
      const placedCount = typeof sideParams?.placedCount === 'number' ? sideParams.placedCount : fallbackPlacedCount;

      this.onBoxTypeChange(side, boxTypeKey, false);
      this.setPlacedCount(side, placedCount, false);
    });

    this.isHydrating = false;
  }

  private persistOperatorScreen(): void {
    if (this.isHydrating || !this.operatorScreen || !this.presenterAPI?.operatorScreenService) {
      return;
    }

    const updatedOperatorScreen: OperatorScreen = {
      ...this.operatorScreen,
      parameters: {
        ...(this.operatorScreen.parameters ?? {}),
        left: {
          boxTypeKey: this.sidePanels[0].selectedBoxTypeKey,
          placedCount: this.sidePanels[0].placedCount
        },
        right: {
          boxTypeKey: this.sidePanels[1].selectedBoxTypeKey,
          placedCount: this.sidePanels[1].placedCount
        },
        boxTypeKey: this.sidePanels[0].selectedBoxTypeKey,
        placedCount: this.sidePanels[0].placedCount
      }
    };

    this.operatorScreen = updatedOperatorScreen;

    this.presenterAPI.operatorScreenService
      .updateOperatorScreen(updatedOperatorScreen)
      .catch((error: unknown) => {
        console.error('Failed to persist operator screen state', error);
      });
  }

  private createSidePanel(id: SideId, label: string): PalletSideState {
    return {
      id,
      label,
      selectedBoxTypeKey: 'medium',
      boxWidth: 55,
      boxHeight: 60,
      placedCount: 10,
      boxes: []
    };
  }
}
