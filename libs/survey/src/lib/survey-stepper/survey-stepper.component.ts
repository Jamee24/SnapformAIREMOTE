import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountingSurvey, IInventorySurveyModel, IStepperModel, ISurveyModel } from '../model/api.interface';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { SurveyType } from '../model/constant.config';

@Component({
    selector: 'app-survey-stepper',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './survey-stepper.component.html',
    styleUrls: ['./survey-stepper.component.scss'],
})
export class SurveyStepperComponent implements OnInit, OnChanges {
    toast!: any;
    @Input() surveyModal = {} as ISurveyModel | IInventorySurveyModel | AccountingSurvey;
    @Input() steps: IStepperModel[] = [];
    @Input() surveyTypeId = '';
    @Input() fromLawFirmApp = false;
    @Output() emitStepChange = new EventEmitter<number>();
    @Output() emitStepComplete = new EventEmitter<number>();


    constructor(private toastr: ToastrService) {
        console.log()
        if (this.surveyModal.isTermAndConditionAccepted) {
            this.emitStepChange.emit(1);
        }
    }
    ngOnInit(): void {
        console.log('');
    }


    goToStep(stepNo: number): void {
        if(this.surveyTypeId === SurveyType.assetTransferring) {
            return;
        }
        if (this.surveyModal.isTermAndConditionAccepted) {
                this.emitStepChange.emit(stepNo);
        }
        else {
            this.toast = {
                message: 'Please accept Privacy Policy!',
                title: 'Error',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

            this.toastr.error(
                this.toast.message,
                this.toast.title,
                this.toast.ic,
            );
        }
    }

    ngOnChanges(changes: SimpleChanges): void {
         if (changes["surveyModal"] != null) {
            if (changes["surveyModal"].currentValue.isTermAndConditionAccepted) {
                this.emitStepChange.emit(1);
            }
            else if (changes["surveyModal"].currentValue.isAttempted) {
                this.emitStepChange.emit(1);
            }
        }
    }

    getStatusClass(status?: number) {
        let classList = '';
        switch (status) {
            case 0: {
                classList = 'bg-secondary-100 border-secondary-400 text-secondary-800';
                break;
            }
            case 1: {
                classList = 'bg-blue-400 border-blue-400 text-white';
                break;
            }
            case 2: {
                classList = 'bg-green-600 border-green-600 text-white';
                break;
            }
            case 3: {
                classList = 'bg-secondary-100 border-alert-400 text-secondary-800';
                break;
            }
            case 4: {
                classList = 'bg-secondary-100 border-alert-400 text-secondary-800';
                break;
            }
            case 5: {
                classList = 'bg-secondary-100 border-alert-400 text-secondary-800';
                break;
            }
            default: {
                classList = 'bg-secondary-100 border-secondary-400 text-secondary-800';
                break;
            }
        }
        return classList;
    }
}

