import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmPopUpComponent } from '../confirm-pop-up/confirm-pop-up.component';
import { IAttachment, IDownloadModel, IS3BucketModel, ISurveyModel } from '../model/api.interface';
import { AttachmentType } from '../model/AttachmentType';
import { SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { LoaderService } from '../service/loader.service';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { UploadService } from '../service/upload.service';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';
import { QuestionAttemptedService } from '../service/question-attempted.service';

@Component({
    selector: 'app-survey-documents',
    standalone: true,
    imports: [CommonModule, FileUploadComponent, MatDialogModule],
    templateUrl: './survey-documents.component.html',
    styleUrls: ['./survey-documents.component.scss'],
})
export class SurveyDocumentsComponent implements OnInit {
    isContactDisabled: boolean;
    @Input() s3BucketModel = {} as IS3BucketModel;
    @Input() isReadOnlyMode = false;
    index: string;
    format: string;
    isDataSaved: any;
    toast!: any;
    apiUrl!: string;
    fileListToBeReturnedForWill: IAttachment[];
    fileListToBeReturnedForFuneral: IAttachment[];
    lastWilldocumentType: AttachmentType;
    lastWillDocumentName: string;
    funeralWilldocumentType: string;
    funeralWillDocumentName: string;
    @Input() surveyModal = {} as ISurveyModel;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepComplete = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() activeStep = 0;
    @Input() isFromUI = false;
    tenantId: string;

    constructor(private dialog: MatDialog, private loader: LoaderService, private toastr: ToastrService, private _uploadService: UploadService, private _questionAttempted: QuestionAttemptedService,
    ) {
        this.index = "0";
        this.format = "image/png, image/gif, image/jpeg, .pdf, .docx,.doc,image/png, image/gif, image/jpeg, .pdf, .docx,.doc,application/pdf";
        this.fileListToBeReturnedForWill = [];
        this.fileListToBeReturnedForFuneral = [];
        this.lastWillDocumentName = "_Last_Will_Testament_Certificate";
        this.funeralWillDocumentName = "_Funeral_Will_Proof_Payment";
        this.lastWilldocumentType = AttachmentType.LastWillAndTestament;
        this.funeralWilldocumentType = AttachmentType.FuneralBillAndPayment;
        this.tenantId = '';
        this.isDataSaved = false;
        this.isContactDisabled = false;
    }

    ngOnInit(): void {
        this.fileListToBeReturnedForWill = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.LastWillAndTestament);
        this.fileListToBeReturnedForFuneral = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.FuneralBillAndPayment);
        const matterName = localStorage.getItem('matterName');
        this.lastWillDocumentName = matterName + this.lastWillDocumentName;
        this.funeralWillDocumentName = matterName + this.funeralWillDocumentName;
        const url = localStorage.getItem('apiGatewayUrl');
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.apiUrl = url!;
        this.currentStep();
        this.checkingForMatterStage();
        console.log('s3BucketModel in contact-info:', this.s3BucketModel);
    }

    async goToNextStep(): Promise<void> {
        if (await this.isFullyAttempted()) {
            localStorage.setItem("isStepCompleted", "2");
            this.emitStepComplete.emit(5);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.emitStepComplete.emit(5);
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
        const customEvent = new CustomEvent('surveyUpdated', { detail: { 
            selectedRoute: 'opening-documents',
            isNavigateToNext: this.isFromUI ? true : false
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep + 1);
    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'opening-documents',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }

    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }



   async confirmPopUp() {
        if (await this.isFullyAttempted()) {
            localStorage.setItem("isStepCompleted", "2");
            this.emitStepComplete.emit(5);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.emitStepComplete.emit(5);
        }
        const isFromLawFirm = localStorage.getItem("isFromLawFirm") === "true";
        const dialogRef = this.dialog.open(ConfirmPopUpComponent, {
            width: '600px',
            height: '300px',
            data: {
                isFromLawFirm: isFromLawFirm
            }
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (!result) {
                window.self.close();
            }
        })

    }

    async addItem(newItem: IAttachment[]) {
        this.surveyModal.documents = [];
        this.surveyModal.documents.push(...newItem, ...this.fileListToBeReturnedForFuneral);
        
        // Wait for all uploads to complete before saving
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveOpeningSurveyByFetch();
        } else {
            // Show warning and save anyway with completed uploads
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: {
                    timeOut: 4000,
                    closeButton: true,
                } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveOpeningSurveyByFetch();
        }
    }
    async addItemFunnel(newItem: IAttachment[]) {
        this.surveyModal.documents = [];
        this.surveyModal.documents.push(...newItem, ...this.fileListToBeReturnedForWill);
        
        // Wait for all uploads to complete before saving
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveOpeningSurveyByFetch();
        } else {
            // Show warning and save anyway with completed uploads
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: {
                    timeOut: 4000,
                    closeButton: true,
                } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveOpeningSurveyByFetch();
        }
    }

    deleteFile(i: number, fileName: string, documentType: number) {
        if (confirm("Are you sure to delete the file " + fileName)) {
            if (documentType == 1) {
                this.fileListToBeReturnedForWill.splice(i, 1);
            }
            else if (documentType == 2) {
                this.fileListToBeReturnedForFuneral.splice(i, 1);
            }
            this.surveyModal.documents = [];
            this.surveyModal.documents.push(...this.fileListToBeReturnedForWill);
            this.surveyModal.documents.push(...this.fileListToBeReturnedForFuneral);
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

    async isFullyAttempted(): Promise<boolean> {
        return this._questionAttempted.checkForDecedentDocument(this.surveyModal.documents);
    }

    private async waitForUploadsToComplete(attachments: IAttachment[], maxWaitTime: number = 30000): Promise<boolean> {
        const startTime = Date.now();
        const checkInterval = 500; // Check every 500ms
        
        return new Promise((resolve) => {
            const checkUploads = () => {
                const allUploaded = attachments.every(attachment => attachment.key && attachment.key.trim() !== '');
                const timeElapsed = Date.now() - startTime;
                
                if (allUploaded) {
                    resolve(true);
                } else if (timeElapsed >= maxWaitTime) {
                    console.warn('Upload timeout: Some files may not have completed uploading');
                    resolve(false);
                } else {
                    setTimeout(checkUploads, checkInterval);
                }
            };
            
            checkUploads();
        });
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
        if (rsponseBody.data != null) {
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

                this.loader.setLoading(false);
            }, 2000)
            this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
        }
    }


    async checkingForMatterStage() {
        
        const isFromLawFirm = localStorage.getItem("isFromLawFirm") == "true";
        const stage = localStorage.getItem("stage");
        const surveyTypeId = localStorage.getItem("surveyTypeId");

        if (stage != 'Opening' && surveyTypeId == 'opening' && !(isFromLawFirm)) {
            this.isContactDisabled = true;
        }
        else {
            this.isContactDisabled = false;
        }
    }
}
