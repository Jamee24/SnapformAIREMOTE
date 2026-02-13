import { APP_INITIALIZER, ErrorHandler, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router, RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { FormsModule } from '@angular/forms';
import { SurveyModule } from '@kingprobatesurvey/survey-lib';
import { OpeningSurveyComponent } from './opening-survey/opening-survey.component';
import { ToastrModule } from 'ngx-toastr';
import { AppConfig } from './app.config';
import { HttpClientModule } from '@angular/common/http';
import { ToastService } from './services/toaster.service';
import * as Sentry from '@sentry/angular';

@NgModule({
    declarations: [AppComponent, OpeningSurveyComponent],
    imports: [
        HttpClientModule,
        BrowserModule,
        RouterModule.forRoot(appRoutes, { initialNavigation: 'enabledBlocking' }),
        BrowserAnimationsModule,
        FormsModule,
        SurveyModule,
        ToastrModule.forRoot(),
    ],
    providers: [
        AppConfig,
        ToastService,
        {
            provide: APP_INITIALIZER,
            useFactory: (config: AppConfig) => () => config.load(),
            deps: [AppConfig],
            multi: true,
        },
        {
            provide: ErrorHandler,
            useValue: Sentry.createErrorHandler(),
        },
        {
            provide: Sentry.TraceService,
            deps: [Router],
        },
        {
            provide: APP_INITIALIZER,
            useFactory: () => () => { console.log() },
            deps: [Sentry.TraceService],
            multi: true,
        },
    ],
    bootstrap: [AppComponent],
    exports: [OpeningSurveyComponent],
})
export class AppModule {
    constructor(trace: Sentry.TraceService) { console.log(); }
}

export function GetEnvironemntUrl(environmentName: string): string {
    switch (environmentName) {
        case 'LOCAL':
            return 'http://localhost:5500';
        case 'STAGE':
            return 'https://lawfirm.66.181.74.116.nip.io/';
        case 'QA':
            return 'https://qa-kps-lawfirm.taazaahost.com';
        case 'PROD':
            return 'https://app.pkesq.com';
        case 'DEV':
            return 'https://kps-dev-law-firm.taazaahost.com/';
        default:
            throw Error('Unexpected environment name');
    }
}

export function GetEnvironment(): string {
    switch (location.origin) {
        case 'http://localhost:5500':
            return 'LOCAL';
        case 'http://localhost:5600':
            return 'LOCAL';

        case 'https://lawfirm.66.181.74.116.nip.io/':
            return 'STAGE';
        case 'https://lawfirm.66.181.74.116.nip.io':
            return 'STAGE';

        case 'https://qa-kps-lawfirm.taazaahost.com/':
            return 'QA';
        case 'https://qa-kps-lawfirm.taazaahost.com':
            return 'QA';

        case 'https://qa-kps-client-survey.taazaahost.com/':
            return 'QA';
        case 'https://qa-kps-client-survey.taazaahost.com':
            return 'QA';

        case 'https://app.pkesq.com/': {
            return 'PROD';
        }
        case 'https://app.pkesq.com': {
            return 'PROD';
        }
        case 'https://client-survey.66.181.74.116.nip.io/': return 'STAGE';
        case 'https://client-survey.66.181.74.116.nip.io': return 'STAGE';
        case 'https://kps-stage-client-survey.taazaahost.com/': return 'STAGE';
        case 'https://kps-stage-client-survey.taazaahost.com': return 'STAGE';

        case 'https://kps-stage-law-firm.taazaahost.com/': return 'STAGE';
        case 'https://kps-stage-law-firm.taazaahost.com': return 'STAGE';

        case 'https://survey.pkesq.com': return 'PROD';
        case 'https://survey.pkesq.com/': return 'PROD';

        case 'https://kps-client-survey.taazaahost.com': return 'QA';
        case 'https://kps-client-survey.taazaahost.com/': return 'QA';

        case 'https://kps-law-firm.taazaahost.com': return 'QA';
        case 'https://kps-law-firm.taazaahost.com/': return 'QA';

        case 'https://kps-preprod-client-survey.taazaahost.com/': return 'PROD';
        case 'https://kps-preprod-client-survey.taazaahost.com': return 'PROD';

        case 'https://kps-dev-law-firm.taazaahost.com/': return 'DEV';
        case 'https://kps-dev-law-firm.taazaahost.com': return 'DEV';


        case 'https://kps-preprod-law-firm.taazaahost.com': return 'PROD';
        case 'https://kps-preprod-law-firm.taazaahost.com/': return 'PROD';

        case 'https://kps-dev-client-survey.taazaahost.com/': return 'DEV';
        case 'https://kps-dev-client-survey.taazaahost.com': return 'DEV';

        case 'https://app.snapformai.com/': return 'PROD';
        case 'https://app.snapformai.com': return 'PROD';

        case 'https://survey.snapformai.com/': return 'PROD';
        case 'https://survey.snapformai.com': return 'PROD';

        default:
            throw Error('Unexpected base URL');
    }
}