/* eslint-disable @nx/enforce-module-boundaries */
import { NgModule } from '@angular/core';
import { SurveyEventService } from './service/survey-event.service';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { SurveyComponent } from './survey.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxPrintModule } from 'ngx-print';
import { SurveyHeaderComponent } from './survey-header/survey-header.component';
import { SurveyStepperComponent } from './survey-stepper/survey-stepper.component';
import { SurveyPrivacyPolicyComponent } from './survey-privacy-policy/survey-privacy-policy.component';
import { SurveyContactInformationComponent } from './survey-contact-information/survey-contact-information.component';
import { SurveyDecedentInformationComponent } from './survey-decedent-information/survey-decedent-information.component';
import { SurveyChoiceQuestionsComponent } from './survey-choice-questions/survey-choice-questions.component';
import { SurveyDocumentsComponent } from './survey-documents/survey-documents.component';
import { APOLLO_OPTIONS } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { InMemoryCache } from '@apollo/client';
import { SurveyAdditionalAssetsComponent } from './survey-additional-assets/survey-additional-assets.component';
import { SurveyDescendantDebtComponent } from './survey-descendant-debt/survey-descendant-debt.component';
import { InventoryDocumentsComponent } from './inventory-documents/inventory-documents.component';
import { SurveyDecedentAssetsComponent } from './survey-decedent-assets/survey-decedent-assets.component';
import { SurveyDecedentHeirsComponent } from './survey-decedent-heirs/survey-decedent-heirs.component';
import { SurveyClientDetailsComponent } from './survey-client-details/survey-client-details.component';
import { InventoryContactInformationComponent } from './inventory-contact-information/inventory-contact-information.component';
import { ConfirmPopUpComponent } from './confirm-pop-up/confirm-pop-up.component';

import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialogModule } from '@angular/material/dialog';
import { HttpClientModule } from '@angular/common/http';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AccountingAssetsDetailsComponent } from './accounting-assets-details/accounting-assets-details.component';
import { AccountingIncomeComponent } from './accounting-income/accounting-income.component';
import { AccountingExpensesComponent } from './accounting-expenses/accounting-expenses.component';
import { AccountingUserDetailsComponent } from './accounting-user-details/accounting-user-details.component';
import { SurveyAccoutingDocumentsComponent } from './survey-accounting-documents/survey-accounting-documents.component';
import { NewlyDicoveredAssetsComponent } from './newly-discovered-assets/newly-discovered-assets.component';
import { AssetListingComponent } from './asset-listing/asset-listing.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SurveyQuestionDynamicComponent } from './survey-question-dynamic/survey-question-dynamic.component';
import { SurveyQuestionDynamic2Component } from './survey-question-dynamic-2/survey-question-dynamic-2.component';

@NgModule({
  providers: [
    SurveyEventService,
    CurrencyPipe,
    {
      provide: APOLLO_OPTIONS,
      useFactory: (httpLink: HttpLink) => {
        return {
          cache: new InMemoryCache(),
          link: httpLink.create({
            uri: 'https://api.pkesq.com/graphql/',
          }),
        };
      },
      deps: [HttpLink],
    },
  ],
  declarations: [SurveyComponent, SurveyHeaderComponent],
  exports: [SurveyComponent, SurveyHeaderComponent],
  imports: [
    CommonModule,
    FormsModule,
    SurveyStepperComponent,
    SurveyPrivacyPolicyComponent,
    SurveyContactInformationComponent,
    SurveyDecedentInformationComponent,
    SurveyChoiceQuestionsComponent,
    SurveyDocumentsComponent,
    SurveyAdditionalAssetsComponent,
    NewlyDicoveredAssetsComponent,
    SurveyDescendantDebtComponent,
    InventoryDocumentsComponent,
    SurveyDecedentAssetsComponent,
    SurveyDecedentHeirsComponent,
    SurveyClientDetailsComponent,
    InventoryContactInformationComponent,
    ConfirmPopUpComponent,
    MatMenuModule,
    MatIconModule,
    MatSelectModule,
      MatFormFieldModule,
      MatTooltipModule,
    MatDialogModule,
    MatAutocompleteModule,
    HttpClientModule,
    NgxDocViewerModule,
    MatButtonModule,
    NgxPrintModule,
    AccountingAssetsDetailsComponent,
    AccountingIncomeComponent,
    AccountingExpensesComponent,
    AccountingUserDetailsComponent,
    SurveyAccoutingDocumentsComponent,
    AssetListingComponent,
    SurveyQuestionDynamicComponent,
    SurveyQuestionDynamic2Component
  ]
})
export class SurveyModule { }