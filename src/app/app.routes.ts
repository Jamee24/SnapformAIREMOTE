import { UrlSegment, Route, UrlMatchResult } from '@angular/router';
import { OpeningSurveyComponent } from './opening-survey/opening-survey.component';
import { GuardSurveyContainerComponent } from './guard-survey-container/guard-survey-container.component';


export function surveyIdEqualsMatcher(segments: UrlSegment[]): UrlMatchResult | null {
    // Match a single segment like "surveyId=xxxx"
    if (segments.length === 1 && segments[0].path.startsWith('surveyId=')) {
        const surveyId = segments[0].path.substring('surveyId='.length);
        return {
            consumed: segments,
            posParams: {
                surveyId: new UrlSegment(surveyId, {})
            }
        };
    }
    return null;
}

export const appRoutes: Route[] = [
    // { path: '', redirectTo: '/survey/opening', pathMatch: 'full' },
    // { path: 'survey', loadChildren: () => import('@kingprobatesurvey/opeing-survey').then(m => m.OpeingSurveyModule) }
    // { path: '', redirectTo: '/', pathMatch: 'full' },
    { path: 'opening/:matterId/:tenantId', component: OpeningSurveyComponent },
    { path: 'inventory/:matterId/:tenantId', component: OpeningSurveyComponent },
    { path: 'accounting/:matterId/:tenantId', component: OpeningSurveyComponent },
    { path: 'newlyDiscoveredAssets/:matterId/:tenantId', component: OpeningSurveyComponent },
    { path: 'guard_opening/:matterId/:tenantId', component: GuardSurveyContainerComponent },
    { path: 'surveyId:surveyId', component: OpeningSurveyComponent },
    { path: 'surveyId/:surveyId', component: OpeningSurveyComponent },
    { matcher: surveyIdEqualsMatcher , component: OpeningSurveyComponent },
];
