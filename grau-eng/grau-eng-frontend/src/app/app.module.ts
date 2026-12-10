import { DoBootstrap, Injector, NgModule } from '@angular/core';
import { PalletSetupComponent } from './components/pallet-setup/pallet-setup.component';
import { PalletizeComponent } from './components/palletize/palletize.component';
import { PalletOperaterComponent } from './components/pallet-operater/pallet-operater.component';

import { UIAngularComponentsModule } from '@universal-robots/ui-angular-components';
import { BrowserModule } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { HttpBackend, HttpClientModule } from '@angular/common/http';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import {MultiTranslateHttpLoader} from 'ngx-translate-multi-http-loader';
import { PATH } from '../generated/contribution-constants';
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";

export const httpLoaderFactory = (http: HttpBackend) =>
    new MultiTranslateHttpLoader(http, [
      { prefix: PATH + '/assets/i18n/', suffix: '.json' },
      { prefix: './ui/assets/i18n/', suffix: '.json' },
    ]);

@NgModule({

  declarations: [
      PalletSetupComponent,
      PalletizeComponent,
      PalletOperaterComponent
],
    imports: [
      BrowserModule,
      BrowserAnimationsModule,
      UIAngularComponentsModule,
      HttpClientModule,
      TranslateModule.forRoot({
        loader: { provide: TranslateLoader, useFactory: httpLoaderFactory, deps: [HttpBackend] },
        useDefaultLang: false,
      })
    ],
    providers: [],
})

export class AppModule implements DoBootstrap {
  constructor(private injector: Injector) {
  }

  ngDoBootstrap() {
    const palletsetupComponent = createCustomElement(PalletSetupComponent, {injector: this.injector});
    customElements.define('grau-eng-grau-eng-pallet-setup', palletsetupComponent);
    const palletizeComponent = createCustomElement(PalletizeComponent, {injector: this.injector});
    customElements.define('grau-eng-grau-eng-palletize', palletizeComponent);
    const palletoperaterComponent = createCustomElement(PalletOperaterComponent, {injector: this.injector});
    customElements.define('grau-eng-grau-eng-pallet-operater', palletoperaterComponent);
  }

  // This function is never called, because we don't want to actually use the workers, just tell webpack about them
  registerWorkersWithWebPack() {
    new Worker(new URL('./components/pallet-setup/pallet-setup.behavior.worker.ts'
        /* webpackChunkName: "pallet-setup.worker" */, import.meta.url), {
      name: 'pallet-setup',
      type: 'module'
    });new Worker(new URL('./components/palletize/palletize.behavior.worker.ts'
        /* webpackChunkName: "palletize.worker" */, import.meta.url), {
      name: 'palletize',
      type: 'module'
    });new Worker(new URL('./components/pallet-operater/pallet-operater.behavior.worker.ts'
        /* webpackChunkName: "pallet-operater.worker" */, import.meta.url), {
      name: 'pallet-operater',
      type: 'module'
    });
  }
}

