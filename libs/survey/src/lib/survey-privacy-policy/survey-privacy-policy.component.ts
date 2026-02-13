import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoaderService } from '../service/loader.service';
import { SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { ISurveyModel } from '../model/api.interface';
import { ToastrService, IndividualConfig } from 'ngx-toastr';
import { SurveyType } from '../model/constant.config';

@Component({
    selector: 'app-survey-privacy-policy',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './survey-privacy-policy.component.html',
    styleUrls: ['./survey-privacy-policy.component.scss'],
})
export class SurveyPrivacyPolicyComponent implements OnInit {

    @Input() currentTab: string = '';
    @Input() surveyTypeId = '';
    public surveyType: typeof SurveyType = SurveyType;
    @Input() surveyModal = {} as ISurveyModel
    @Input() isReadOnlyMode: boolean = false;

    apiUrl: string = '';
    tenantId: string = '';
    isDataSaved: boolean = false;
    toast: any; 

    constructor(
        private readonly loader: LoaderService,
        private readonly toastr: ToastrService
    ) { }

    ngOnInit(): void {
        this.apiUrl = localStorage.getItem('apiGatewayUrl')!;
        this.tenantId = localStorage.getItem('tenantId')!;
    }

    goToNextStep(): void {
        if (this.surveyModal.isTermAndConditionAccepted) {
            this.handleNavigation(this.currentTab);
        } else {
            this.surveyModal.isTermAndConditionAccepted = true;
            this.saveOpeningSurveyByFetch(); 
        }
    }

    async saveOpeningSurveyByFetch() {
        
        const model = this.surveyModal;
        this.loader.setLoading(true);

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

        this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
        if (this.isDataSaved) {
            setTimeout(() => {
                this.loader.setLoading(false)
            }, 2000)
            this.handleNavigation(this.currentTab);
            this.toast = {
                message: 'Survey Updated Successfully!',
                title: 'Success',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };
            this.toastr.success(
                this.toast.message,
                this.toast.title,
                this.toast.ic,
            );
        }
    }

    handleNavigation(nextTab: string) {
        const customEvent = new CustomEvent('surveyUpdated', { detail: { 
            selectedRoute: nextTab,
            isNavigateToNext: true
        } });
        window.dispatchEvent(customEvent);
    }

}