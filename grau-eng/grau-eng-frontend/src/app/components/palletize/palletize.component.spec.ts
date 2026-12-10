import {ComponentFixture, TestBed} from '@angular/core/testing';
import { PalletizeComponent} from "./palletize.component";
import {TranslateLoader, TranslateModule} from "@ngx-translate/core";
import {Observable, of} from "rxjs";

describe('PalletizeComponent', () => {
  let fixture: ComponentFixture<PalletizeComponent>;
  let component: PalletizeComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PalletizeComponent],
      imports: [TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader, useValue: {
            getTranslation(): Observable<Record<string, string>> {
              return of({});
            }
          }
        }
      })],
    }).compileComponents();

    fixture = TestBed.createComponent(PalletizeComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
