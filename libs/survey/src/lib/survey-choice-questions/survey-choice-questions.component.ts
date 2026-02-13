import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ISurveyModel } from '../model/api.interface';
import { SurveyDecedentAssetsComponent } from '../survey-decedent-assets/survey-decedent-assets.component';
import { FormsModule } from '@angular/forms';
import { SurveyDecedentHeirsComponent } from '../survey-decedent-heirs/survey-decedent-heirs.component';
import { SAVE_OPENING_SURVERY } from '../graphQL/mutation';

@Component({
    selector: 'app-survey-choice-questions',
    standalone: true,
    imports: [CommonModule, FormsModule, SurveyDecedentAssetsComponent, SurveyDecedentHeirsComponent],
    templateUrl: './survey-choice-questions.component.html',
    styleUrls: ['./survey-choice-questions.component.scss'],
})
export class SurveyChoiceQuestionsComponent implements OnInit {
    apiUrl!: string;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() activeStep = 0;
    @Input() stepTitle = '';
    @Input() surveyModal = {} as ISurveyModel;
    @Input() hasDecendentAssets = false;
    @Input() hasdecedentHeirs = false;
    isDataSaved: boolean;
    isFormValid: boolean;
    tenantId: string;
    constructor() {
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
        this.isDataSaved = false;
        this.isFormValid = false;
        this.tenantId = '';
    }

    ngOnInit(): void {
       
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.currentStep();

    }

    goToNextStep(): void {
         this.saveOpeningSurveyByFetch();
        // this.emitStepChange.emit(this.activeStep + 1);
    }

    goToPrevStep(): void {
        this.emitStepChange.emit(this.activeStep - 1);
    }

    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }

    async saveOpeningSurveyByFetch() {
        const model = this.surveyModal;

        this.SetQuestionResponses();

        if (!this.isFormValid) {
            this.isFormValid = true;
            return;
        }
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId
            },
            body: JSON.stringify({
                query: SAVE_OPENING_SURVERY,
                variables: {
                    parameter: model,
                },
            })

        })
        const rsponseBody = await response.json();
        //this.surveyModel = rsponseBody.data.openingSurveyById;

        this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
        if (this.isDataSaved) {
            this.emitStepChange.emit(this.activeStep + 1);
        }
    }

    async SetQuestionResponses() {
        if (!this.surveyModal.decedentAssets.anyExpectedMoney) {
            this.surveyModal.decedentAssets.expectedMoneyDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.expectedMoneyDetails.length==0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyInvestments) {
            this.surveyModal.decedentAssets.investmentDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.investmentDetails.length == 0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyJointBankAccount) {
            this.surveyModal.decedentAssets.bankDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.bankDetails.length == 0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyLifeInsurancePolicies) {
            this.surveyModal.decedentAssets.lifeInsurancePolicies = [];
        }

        else {
            if (this.surveyModal.decedentAssets.lifeInsurancePolicies.length == 0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyOwnBusiness) {
            this.surveyModal.decedentAssets.ownBusinessDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.ownBusinessDetails.length == 0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyPaidVehical) {
            this.surveyModal.decedentAssets.vehicalDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.vehicalDetails.length == 0) {
                this.isFormValid = false;
            }
        }


        if (!this.surveyModal.decedentAssets.anyRealEstate) {
            this.surveyModal.decedentAssets.realEstates = [];
        }

        else {
            if (this.surveyModal.decedentAssets.realEstates.length == 0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyUncashedChecks) {
            this.surveyModal.decedentAssets.uncashedCheckDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.uncashedCheckDetails.length == 0) {
                this.isFormValid = false;
            }
        }


        if (!this.surveyModal.decedentAssets.anyValuableProperty) {
            this.surveyModal.decedentAssets.valuablePersonalProperties = [];
        }
        else {
            if (this.surveyModal.decedentAssets.valuablePersonalProperties.length == 0) {
                this.isFormValid = false;
            }
        }

    }
}

