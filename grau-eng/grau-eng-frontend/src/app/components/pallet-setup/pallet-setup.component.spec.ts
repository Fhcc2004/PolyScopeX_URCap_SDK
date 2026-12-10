import {ComponentFixture, TestBed} from '@angular/core/testing';
import { PalletSetupComponent} from "./PalletSetup.component";
import {TranslateLoader, TranslateModule} from "@ngx-translate/core";
import {Observable, of} from "rxjs";

describe('PalletSetupComponent', () => {
  let fixture: ComponentFixture<PalletSetupComponent>;
  let component: PalletSetupComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PalletSetupComponent],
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

    fixture = TestBed.createComponent(PalletSetupComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
