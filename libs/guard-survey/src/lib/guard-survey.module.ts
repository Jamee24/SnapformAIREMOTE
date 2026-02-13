import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { guardSurveyRoutes } from './lib.routes';
import { GuardOpeningSurveyComponent } from './guard-opening-survey/guard-opening-survey.component';
import { StepperComponent } from './stepper/stepper.component';
import { GuardPrivacyPolicyComponent } from './guard-privacy-policy/guard-privacy-policy.component';
import { GuardContactInfoComponent } from './guard-contact-info/guard-contact-info.component';
import { GuardWardInfoComponent } from './guard-ward-info/guard-ward-info.component';
import { GuardNextKinComponent } from './guard-next-kin/guard-next-kin.component';
import { GuardSourceIncomeComponent } from './guard-source-income/guard-source-income.component';
import { GuardUploadDocumentsComponent } from './guard-upload-documents/guard-upload-documents.component';
import { GuardDebtsWardComponent } from './guard-debts-ward/guard-debts-ward.component';
import { GuardUserInterviewComponent } from './guard-user-interview/guard-user-interview.component';
import { GuardAdditionalAssetsComponent } from './components/guard-additional-assets/guard-additional-assets.component';
import { GuardInventroyDebtsWardComponent } from './components/guard-inventroy-debts-ward/guard-inventroy-debts-ward.component';

@NgModule({
  declarations: [GuardOpeningSurveyComponent],
  imports: [
    CommonModule,
    StepperComponent,
    GuardPrivacyPolicyComponent,
    GuardContactInfoComponent,
    GuardWardInfoComponent,
    GuardNextKinComponent,
    GuardSourceIncomeComponent,
    GuardDebtsWardComponent,
    GuardUploadDocumentsComponent,
    GuardUserInterviewComponent,
    GuardAdditionalAssetsComponent,
    RouterModule.forChild(guardSurveyRoutes),
    GuardInventroyDebtsWardComponent
  ],
  exports: [GuardOpeningSurveyComponent],
})
export class GuardSurveyModule {}
