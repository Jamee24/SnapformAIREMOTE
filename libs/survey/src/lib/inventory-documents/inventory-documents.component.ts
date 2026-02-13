import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IAttachment, IDownloadModel, IInventorySurveyModel, IS3BucketModel } from '../model/api.interface';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmPopUpComponent } from '../confirm-pop-up/confirm-pop-up.component';
import { AttachmentType } from '../model/AttachmentType';
import { UploadService } from '../service/upload.service';
import { LoaderService } from '../service/loader.service';
import { SAVE_INVENTORY_SURVERY } from '../graphQL/mutation';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';

@Component({
    selector: 'app-inventory-documents',
    standalone: true,
    imports: [CommonModule, FormsModule, FileUploadComponent, CurrencyPipe],
    templateUrl: './inventory-documents.component.html',
    styleUrls: ['./inventory-documents.component.scss'],
})
export class InventoryDocumentsComponent implements OnInit {
    @Input() surveyModal = {} as IInventorySurveyModel;
    @Input() s3BucketModel = {} as IS3BucketModel;
    index: string;
    format: string;
    isDataSaved: any;
    toast!: any;
    tenantId!: string;
    apiUrl!: string;

    fileListToBeReturnedForBankStatement: IAttachment[];
    fileListToBeReturnedForInvestment: IAttachment[];
    fileListToBeReturnedForRetirement: IAttachment[];
    fileListToBeReturnedForVehicleTitles: IAttachment[];
    fileListToBeReturnedForLifeInsurance: IAttachment[];
    fileListToBeReturnedForAdditionalAssets: IAttachment[];
    fileListToBeReturnedForFuneralBill: IAttachment[];
    fileListToBeReturnedForMedicalBill: IAttachment[];
    fileListToBeReturnedForBillCopies: IAttachment[];

    bankStatmentsdocumentType: string;
    investmentdocumentType: string;
    retirementDocumentType: string;
    vehicleTitlesDocumentType: string;
    lifeInsuranceDocumentType: string;
    additionalAssetsDocumentType: string;
    funeralBillDocumentType: string;
    medicalBillsDocumentType: string;
    billCopiesDocumentType: string;

    bankStatementDocumentName: string;
    investmentDocumentName: string;
    retirementDocumentName: string;
    vehicleTitleDocumentName: string;
    lifeInsuranceDocumentName: string;
    additionalAssetsDocumentName: string;
    funeralBillDocumentName: string;
    medicalBillDocumentName: string;
    billCopiesDocumentName: string;
    isContactDisabled: boolean;

    constructor(private dialog: MatDialog, private _uploadService: UploadService, private loader: LoaderService, private toastr: ToastrService) {
        this.index = "0";
        this.format = "image/png, image/gif, image/jpeg, .pdf, .docx,.doc,image/png, image/gif, image/jpeg, .pdf, .docx,.doc,application/pdf";
        this.bankStatmentsdocumentType = AttachmentType.BankStatement;
        this.investmentdocumentType = AttachmentType.InvestmentStatement;
        this.retirementDocumentType = AttachmentType.RetirementAccountStatement;
        this.vehicleTitlesDocumentType = AttachmentType.VehicleTitle;
        this.lifeInsuranceDocumentType = AttachmentType.LifeInsurancePolicy;
        this.additionalAssetsDocumentType = AttachmentType.AdditionalAsset;
        this.funeralBillDocumentType = AttachmentType.FuneralBillAndPayment;
        this.medicalBillsDocumentType = AttachmentType.MedicalBill;
        this.billCopiesDocumentType = AttachmentType.CopiesOfBill;

        this.fileListToBeReturnedForBankStatement = [];
        this.fileListToBeReturnedForInvestment = [];
        this.fileListToBeReturnedForRetirement = [];
        this.fileListToBeReturnedForVehicleTitles = [];
        this.fileListToBeReturnedForLifeInsurance = [];
        this.fileListToBeReturnedForAdditionalAssets = [];
        this.fileListToBeReturnedForFuneralBill = [];
        this.fileListToBeReturnedForMedicalBill = [];
        this.fileListToBeReturnedForBillCopies = [];

        this.investmentDocumentName = "_Investment_Document";
        this.bankStatementDocumentName = "_Bank_Statement";
        this.retirementDocumentName = "_Retirement_Statement";
        this.vehicleTitleDocumentName = "_Vehicle_Title";
        this.lifeInsuranceDocumentName = "_LifeInsurance_Document";
        this.additionalAssetsDocumentName = "_Additional_Assets";
        this.funeralBillDocumentName = "_Funeral_Bill_Payment";
        this.medicalBillDocumentName = "_Medical_Bill";
        this.billCopiesDocumentName = "_Bill_Copies";
        this.isContactDisabled = false;
        this.checkingForMatterStage();
        
    }

    ngOnInit(): void {
        this.fileListToBeReturnedForBankStatement = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.BankStatement);
        this.fileListToBeReturnedForInvestment = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.InvestmentStatement);
        this.fileListToBeReturnedForRetirement = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.RetirementAccountStatement);
        this.fileListToBeReturnedForVehicleTitles = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.VehicleTitle);
        this.fileListToBeReturnedForLifeInsurance = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.LifeInsurancePolicy);
        this.fileListToBeReturnedForAdditionalAssets = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.AdditionalAsset);
        this.fileListToBeReturnedForFuneralBill = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.FuneralBillAndPayment);
        this.fileListToBeReturnedForMedicalBill = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.MedicalBill);
        this.fileListToBeReturnedForBillCopies = this.surveyModal.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.CopiesOfBill);

        const matterName = localStorage.getItem('matterName');
        const url = localStorage.getItem('apiGatewayUrl');
        const teantId = localStorage.getItem('tenantId');

        this.apiUrl = url!;
        this.tenantId = teantId!;
        this.isDataSaved = false;

        this.bankStatementDocumentName = matterName + this.bankStatementDocumentName;
        this.investmentDocumentName = matterName + this.investmentDocumentName;
        this.retirementDocumentName = matterName + this.retirementDocumentName;
        this.vehicleTitleDocumentName = matterName + this.vehicleTitleDocumentName;
        this.lifeInsuranceDocumentName = matterName + this.lifeInsuranceDocumentName;
        this.additionalAssetsDocumentName = matterName + this.additionalAssetsDocumentName;
        this.funeralBillDocumentName = matterName + this.funeralBillDocumentName;
        this.medicalBillDocumentName = matterName + this.medicalBillDocumentName;
        this.billCopiesDocumentName = matterName + this.billCopiesDocumentName;
    }
    @Input() activeStep = 0;
    @Input() isReadOnlyMode = false;
    @Input() surveyTypeId = '';
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() isFromUI = false;
    @Input() isFromLawFirm = false;


    goToNextStep(): void {
        this.emitStepChange.emit(this.activeStep + 1);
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
        const isFromLawFirm = localStorage.getItem("isFromLawFirm") == "true";
        const customEvent = new CustomEvent('surveyUpdated', { detail: { 
            selectedRoute: 'inventory-documents',
            isNavigateToNext: isFromLawFirm ? true : false
        } });
        window.dispatchEvent(customEvent);
        if(!isFromLawFirm) {
            this.confirmPopUp();
        }
    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'inventory-documents',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }

    confirmPopUp(): void {
        const dialogRef = this.dialog.open(ConfirmPopUpComponent, {
            width: '600px',
            height: '300px',
            data: {
                isFromLawFirm: this.isFromLawFirm // Pass isFromLawFirm to the dialog
            }

        });

        dialogRef.afterClosed().subscribe((result) => {
            if (!result) {
                window.self.close();
            }
        })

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

    async addItemBankStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForBankStatement = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForBankStatement);
        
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

    async addItemInvestment(newItem: IAttachment[]) {
        this.fileListToBeReturnedForInvestment = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForInvestment);
        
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

    async addItemRetirement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForRetirement = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForRetirement);
        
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

    async addItemVehicleTitle(newItem: IAttachment[]) {
        this.fileListToBeReturnedForVehicleTitles = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForVehicleTitles);
        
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
    async addItemLifeInsurance(newItem: IAttachment[]) {
        this.fileListToBeReturnedForLifeInsurance = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForLifeInsurance);
        
        // Wait for all uploads to complete before saving
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveOpeningSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveOpeningSurveyByFetch();
        }
    }

    async addItemAdditionalAsset(newItem: IAttachment[]) {
        this.fileListToBeReturnedForAdditionalAssets = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForAdditionalAssets);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveOpeningSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveOpeningSurveyByFetch();
        }
    }

    async addItemFuneralBill(newItem: IAttachment[]) {
        this.fileListToBeReturnedForFuneralBill = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForFuneralBill);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveOpeningSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveOpeningSurveyByFetch();
        }
    }

    async addItemMedicalBill(newItem: IAttachment[]) {
        this.fileListToBeReturnedForMedicalBill = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForMedicalBill);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveOpeningSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveOpeningSurveyByFetch();
        }
    }

    async addItemCopiesBill(newItem: IAttachment[]) {
        this.fileListToBeReturnedForBillCopies = (newItem);
        this.surveyModal.documents.push(...this.fileListToBeReturnedForBillCopies);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveOpeningSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveOpeningSurveyByFetch();
        }
    }

    deleteFile(i: number, fileName: string, documentType: number) {

        if (confirm("Are you sure to delete the file " + fileName)) {

            if (documentType == 1) {
                this.fileListToBeReturnedForBankStatement.splice(i, 1);
            }
            else if (documentType == 2) {
                this.fileListToBeReturnedForInvestment.splice(i, 1);
            }
            else if (documentType == 3) {
                this.fileListToBeReturnedForRetirement.splice(i, 1);
            }
            else if (documentType == 4) {
                this.fileListToBeReturnedForVehicleTitles.splice(i, 1);
            }
            else if (documentType == 5) {
                this.fileListToBeReturnedForLifeInsurance.splice(i, 1);
            }
            else if (documentType == 6) {
                this.fileListToBeReturnedForAdditionalAssets.splice(i, 1);
            }
            else if (documentType == 7) {
                this.fileListToBeReturnedForFuneralBill.splice(i, 1);
            }
            else if (documentType == 8) {
                this.fileListToBeReturnedForMedicalBill.splice(i, 1);
            }
            else if (documentType == 9) {
                this.fileListToBeReturnedForBillCopies.splice(i, 1);
            }
            this.surveyModal.documents = [];
            this.surveyModal.documents.push(...this.fileListToBeReturnedForBankStatement, ...this.fileListToBeReturnedForInvestment, ...this.fileListToBeReturnedForRetirement
                , ...this.fileListToBeReturnedForVehicleTitles, ...this.fileListToBeReturnedForLifeInsurance, ...this.fileListToBeReturnedForAdditionalAssets
                , ...this.fileListToBeReturnedForFuneralBill, ...this.fileListToBeReturnedForMedicalBill, ...this.fileListToBeReturnedForBillCopies)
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

    async saveOpeningSurveyByFetch() {

        const model = this.surveyModal;
        this.loader.setLoading(true);
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId
            },
            body: JSON.stringify({
                query: SAVE_INVENTORY_SURVERY,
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
                this.loader.setLoading(false)
            }, 2000)
            this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
        }
    }

    async checkingForMatterStage() {
       
        const isFromLawFirm = localStorage.getItem("isFromLawFirm") == "true";
        const stage = localStorage.getItem("stage");
        const surveyTypeId = localStorage.getItem("surveyTypeId");

        if ((stage == 'Accounting' || stage == 'Asset Transfer') && surveyTypeId == 'inventory' && !(isFromLawFirm)) {
            this.isContactDisabled = true;
        }
        else {
            this.isContactDisabled = false;
        }
    }

}
