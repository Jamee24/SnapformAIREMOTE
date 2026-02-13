/* eslint-disable @typescript-eslint/no-inferrable-types */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IAttachment, IDownloadModel, IMatterModel, IS3BucketModel, ISurveyModel, addressWithCounty } from '../model/api.interface';
import { AttachmentType } from "../model/AttachmentType";
import { FormsModule } from '@angular/forms';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { LoaderService } from '../service/loader.service';
import { UploadService } from '../service/upload.service';
import { HttpClient } from '@angular/common/http';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';
import { MatDialog } from '@angular/material/dialog';
import { QuestionAttemptedService } from '../service/question-attempted.service';
import { NumericDirective } from '../directives/numeric.directive';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';

@Component({
    selector: 'app-survey-decedent-information',
    standalone: true,
    imports: [CommonModule, FormsModule, FileUploadComponent, NumericDirective, NgxMaskDirective],
    providers: [
        provideNgxMask(),
    ],
    templateUrl: './survey-decedent-information.component.html',
    styleUrls: ['./survey-decedent-information.component.scss'],
})
export class SurveyDecedentInformationComponent implements OnInit {
    isContactDisabled: boolean = false;
    index: string;
    format: string;
    deletingFile: boolean;
    apiUrl!: string;
    toast!: any;
    documentType: AttachmentType;
    documentName: string;
    @Input() activeStep = 0;
    @Input() surveyModal = {} as ISurveyModel;
    @Input() s3BucketModel = {} as IS3BucketModel;
    @Input() isFromLawFirm: boolean = false;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Output() emitStepComplete = new EventEmitter<number>();

    @Input() surveyTypeId = '';
    @Input() matterModal = {} as IMatterModel;
    @Input() isReadOnlyMode: boolean = false;

    isDataSaved: boolean;
    tenantId: string;
    fileListToBeReturned: IAttachment[];
    constructor(private toastr: ToastrService, private loader: LoaderService, private _uploadService: UploadService, private httpClient: HttpClient, private dialog: MatDialog, private _questionAttempted: QuestionAttemptedService) {
        this.index = "0";
        this.format = "image/png, image/gif, image/jpeg, .pdf, .docx,.doc,image/png, image/gif, image/jpeg, .pdf, .docx,.doc,application/pdf";
        this.isDataSaved = false;
        this.tenantId = '';

        this.documentType = AttachmentType.DeathCertificate;
        this.documentName = "_Death_Certificate";
        this.fileListToBeReturned = [];
        this.deletingFile = false;
        this.checkingForMatterStage();
    }



    ngOnInit(): void {
        if (this.surveyModal.decedentInformation.decedentAddress == null || this.surveyModal.decedentInformation.decedentAddress.country == null) {
            this.surveyModal.decedentInformation.decedentAddress = new addressWithCounty();
            this.surveyModal.decedentInformation.decedentAddress.country = "US";
        }
        this.fileListToBeReturned = this.surveyModal.decedentInformation.deathCertificate;
        const matterName = localStorage.getItem('matterName');
        this.documentName = matterName + this.documentName;
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.currentStep();
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
    }

    goToNextStep(fromSaveBtn: boolean): void {
        this.saveOpeningSurveyByFetch(fromSaveBtn);

    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'opening-decedent-information',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }

    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }

    async saveOpeningSurveyByFetch(fromSaveBtn?: boolean) {
        // Validate SSN Number if provided
        const ssnNumber = this.surveyModal.decedentInformation.ssnNumber;
        if (ssnNumber && ssnNumber.trim() !== '') {
            if (ssnNumber.length < 9) {
                return;
            }
        }

        const model = this.surveyModal;
        if (await this.isFullyAttempted()) {
            localStorage.setItem("isStepCompleted", "2");
            this.emitStepComplete.emit(2);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.emitStepComplete.emit(2);
        }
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
        if (rsponseBody.data != null) {
            if(fromSaveBtn) {
                const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                    selectedRoute: 'opening-decedent-information',
                    isNavigateToNext: true
                } });
                window.dispatchEvent(customEvent);
            }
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
            setTimeout(() => {
                this.loader.setLoading(false)
            }, 2000)
            this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
            if (this.isDataSaved) {

                if (!this.deletingFile) {

                    this.emitStepChange.emit(this.activeStep + 1);
                }
                else {
                    this.deletingFile = false;
                }
            }
        }
    }


    goToNextStep2() {
        this.emitStepChange.emit(this.activeStep + 1);
    }

    addItem(newItem: IAttachment[]) {
        this.fileListToBeReturned = (newItem);
        this.surveyModal.decedentInformation.deathCertificate = this.fileListToBeReturned;
        this.deletingFile = true;
        this.saveOpeningSurveyByFetch();
    }
    deleteFile(i: number, fileName: string) {
        if (confirm("Are you sure to delete the file " + fileName)) {
            this.surveyModal.decedentInformation.deathCertificate.splice(i, 1);
            this.deletingFile = true;
            this.saveOpeningSurveyByFetch();
        }

    }
    downloadFile(key: string, fileName: string) {
        this.loader.setFileLoading(true);
        this._uploadService.downloadFile(key, this.s3BucketModel).then(response => {
            // Handle the file download here

            const uint8Array = response.Body;
            const blob = new Blob([uint8Array]);
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(blob);
            downloadLink.download = fileName;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            this.loader.setFileLoading(false);
        })
            .catch(error => {
                console.error('Error downloading file:', error);
                this.loader.setFileLoading(false);
            });;
    }

    async viewDoc(file: IAttachment) {
        const downloadModel = new IDownloadModel();
        downloadModel.file = file;
        downloadModel.s3BucketModel = this.s3BucketModel;
        const dialogRef = this.dialog.open(FileViewerComponent, {
            width: '700px',
            height: '700px',
            data: {
                downloadModel
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (!result) {
                window.self.close();
            }
        })
    }

    validateNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;

        if (charCode == 46) {
            const spilltedValue = e.target.value.split('.');
            if (spilltedValue.length > 1) {
                return false;
            }
        }
        if (charCode > 31 && (charCode < 48 || charCode > 57) && charCode != 46) {
            return false
        }
        return true
    }

    async isFullyAttempted(): Promise<boolean> {
        return this._questionAttempted.checkForDecedentInformation(this.surveyModal.decedentInformation);
    }


    async checkingForMatterStage() {
       
        const isFromLawFirm = localStorage.getItem("isFromLawFirm") == "true";
        const stage = localStorage.getItem("stage");
        const surveyTypeId = localStorage.getItem("surveyTypeId");

        if (stage != 'Opening' && surveyTypeId == 'opening' && !(isFromLawFirm)) {
            this.isContactDisabled = false;
        }
        else {
            this.isContactDisabled = true;
        }
    }
}

