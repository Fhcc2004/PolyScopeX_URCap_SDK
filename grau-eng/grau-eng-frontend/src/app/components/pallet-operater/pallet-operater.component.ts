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

type OperatorScreenParams = {
  boxTypeKey: string;
  placedCount: number;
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

  palletWidth = 380;
  palletHeight = 220;
  selectedBoxTypeKey = 'medium';
  boxWidth = 55;
  boxHeight = 60;
  gap = 5;
  placedCount = 10;

  boxes: Array<{ x: number; y: number; placed: boolean }> = [];
  private isHydrating = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.operatorScreen?.currentValue) {
      this.loadFromOperatorScreen();
    }
  }

  constructor() {
    this.onBoxTypeChange(this.selectedBoxTypeKey, false);
    this.setPlacedCount(this.placedCount, false);
  }

  get totalCount(): number {
    return this.boxes.length;
  }

  get progressPercent(): number {
    return this.totalCount > 0 ? (this.placedCount / this.totalCount) * 100 : 0;
  }

  // Box Types
  boxTypes: BoxType[] = [
    { key: 'small', label: 'Small (45x50)', width: 45, height: 50 },
    { key: 'medium', label: 'Medium (55x60)', width: 55, height: 60 },
    { key: 'large', label: 'Large (70x80)', width: 70, height: 80 }
  ];

  setPlacedCount(value: number, persist = true): void {
    const clamped = Math.max(0, Math.min(value, this.totalCount));
    this.placedCount = clamped;
    this.generateBoxes();
    if (persist) {
      this.persistOperatorScreen();
    }
  }

  increasePlaced(): void {
    this.setPlacedCount(this.placedCount + 1);
  }

  decreasePlaced(): void {
    this.setPlacedCount(this.placedCount - 1);
  }

  onBoxTypeChange(key: string, persist = true): void {
    this.selectedBoxTypeKey = key;
    const selected = this.boxTypes.find(t => t.key === key);
    if (!selected) {
      return;
    }

    this.boxWidth = selected.width;
    this.boxHeight = selected.height;
    this.generateBoxes();
    this.setPlacedCount(this.placedCount, false);
    if (persist) {
      this.persistOperatorScreen();
    }
  }

  private generateBoxes(): void {
    const startX = 30;
    const startY = 30;

    const cols = Math.floor(this.palletWidth / (this.boxWidth + this.gap));
    const rows = Math.floor(this.palletHeight / (this.boxHeight + this.gap));

    const generated: Array<{ x: number; y: number; placed: boolean }> = [];
    let index = 0;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        generated.push({
          x: startX + col * (this.boxWidth + this.gap),
          y: startY + row * (this.boxHeight + this.gap),
          placed: index < this.placedCount
        });
        index++;
      }
    }

    this.boxes = generated;
  }

  private loadFromOperatorScreen(): void {
    if (!this.operatorScreen) {
      return;
    }

    this.isHydrating = true;

    const params = this.operatorScreen.parameters as Partial<OperatorScreenParams> | undefined;
    const boxTypeKey = params?.boxTypeKey ?? 'medium';
    const placedCount = typeof params?.placedCount === 'number' ? params.placedCount : 10;

    this.onBoxTypeChange(boxTypeKey, false);
    this.setPlacedCount(placedCount, false);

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
        boxTypeKey: this.selectedBoxTypeKey,
        placedCount: this.placedCount
      }
    };

    this.operatorScreen = updatedOperatorScreen;

    this.presenterAPI.operatorScreenService
      .updateOperatorScreen(updatedOperatorScreen)
      .catch((error: unknown) => {
        console.error('Failed to persist operator screen state', error);
      });
  }
}
