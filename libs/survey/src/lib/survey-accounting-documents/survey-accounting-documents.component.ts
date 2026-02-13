import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmPopUpComponent } from '../confirm-pop-up/confirm-pop-up.component';
import { AccountingSurvey, IAttachment, IDownloadModel, IMatterModel, IS3BucketModel, Income } from '../model/api.interface';

import { AttachmentType } from '../model/AttachmentType';
import { SAVE_ACCOUTNING_SURVERY, SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { LoaderService } from '../service/loader.service';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { UploadService } from '../service/upload.service';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';
import { QuestionAttemptedService } from '../service/question-attempted.service';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Get_ACCOUNTING } from '../graphQL/queries';

@Component({
    selector: 'app-accounting-survey-documents',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, FormsModule, MatDatepickerModule, MatNativeDateModule, FileUploadComponent],
    templateUrl: './survey-accounting-documents.component.html',
    styleUrls: ['./survey-accounting-documents.component.scss'],
})
export class SurveyAccoutingDocumentsComponent implements OnInit {
    @Input() activeStep = 0;
    @Input() surveyTypeId = '';
    @Input() surveyModal = {} as AccountingSurvey;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() matterModal = {} as IMatterModel;
    @Input() isFromUI = false;
    @Input() isFromLawFirm = false;
    @Input() s3BucketModel = {} as IS3BucketModel;
    @Input() isReadOnlyMode = false;
    @Output() emitStepComplete = new EventEmitter<number>();

    fileListToBeReturnedForVehicleTiles: IAttachment[];
    fileListToBeReturnedForRetirement: IAttachment[];
    fileListToBeReturnedForAnyOtherDocumentStatement: IAttachment[];
    index: string;
    format: string;
    isDataSaved: any;
    toast!: any;
    apiUrl!: string;
    newDocumentForm!: FormGroup;

    isSubmitted: boolean;
    isFormValid: boolean;
    name: string;

    additionalIncomeType: string;

    accountingSurvey: AccountingSurvey;

    fileListToBeReturnedForWill: IAttachment[];
    fileListToBeReturnedForFuneral: IAttachment[];
    lastWilldocumentType: AttachmentType;
    lastWillDocumentName: string;
    funeralWilldocumentType: string;
    funeralWillDocumentName: string;

    tenantId: string;

    fileListToBeReturnedForBankStatement: IAttachment[];
    fileListToBeReturnedForMortgage: IAttachment[];
    fileListToBeReturnedForInvestment: IAttachment[];
    fileListToBeReturnedForLifeInsurance: IAttachment[];
    fileListToBeReturnedForAdditionalAssets: IAttachment[];
    fileListToBeReturnedForFuneralBill: IAttachment[];
    fileListToBeReturnedForMedicalBill: IAttachment[];
    fileListToBeReturnedForBillCopies: IAttachment[];
    fileListToBeReturnedForOtherBillCopies: IAttachment[];
    fileListToBeReturnedForAltaStatement: IAttachment[];
    fileListToBeReturnedForExpensesAndReceiptsStatement: IAttachment[];
    fileListToBeReturnedForLawFirmExpensesStatement: IAttachment[];

    bankStatementDocumentName: string;
    bankStatmentsdocumentType: string;

    mortgageStatmentsdocumentType: string;
    mortgageStatementDocumentName: string;

    investestmentStatementDocumentName: string;
    investestmentStatmentsdocumentType: string;

    retirementStatementDocumentName: string;
    retirementStatmentsdocumentType: string;

    vehicleTilesStatementDocumentName: string;
    vehicleTilesStatmentsdocumentType: string;

    lifeInsuranceStatementDocumentName: string;
    lifeInsuranceStatmentsdocumentType: string;


    additionalAssetStatementDocumentName: string;
    additionalAssetStatmentsdocumentType: string;


    funeralBillsStatementDocumentName: string;
    funeralBillsStatmentsdocumentType: string;


    medicalBillsStatementDocumentName: string;
    medicalBillsStatmentsdocumentType: string;


    otherBillsStatementDocumentName: string;
    otherBillsStatmentsdocumentType: string;

    altaStatementForHouseSaleDocumentName: string;
    altaStatementForHouseSaleDocumentType: string;


    expensesAndReceiptsStatementForHouseSaleDocumentName: string;
    expensesAndReceiptsStatementForHouseSaleDocumentType: string;

    lawFirmExpensesStatementForHouseSaleDocumentName: string;
    lawFirmExpensesStatemenForHouseSaleDocumentType: string;

    anyOtherDocumentName: string;
    anyOtherDocumentType: string;
    constructor(private dialog: MatDialog, private loader: LoaderService, private toastr: ToastrService, private _uploadService: UploadService, private _questionAttempted: QuestionAttemptedService,
        private $fb: FormBuilder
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
        this.isSubmitted = false;
        this.isFormValid = false;
        this.additionalIncomeType = AttachmentType.AdditionalIncome;

        this.fileListToBeReturnedForRetirement = [];
        const matterName = localStorage.getItem('matterName');
        this.name = matterName + "_AdditionalIncome";
        this.accountingSurvey = new AccountingSurvey();


        this.fileListToBeReturnedForBankStatement = [];
        this.fileListToBeReturnedForMortgage = [];
        this.fileListToBeReturnedForVehicleTiles = [];
        this.fileListToBeReturnedForInvestment = [];
        this.fileListToBeReturnedForLifeInsurance = [];
        this.fileListToBeReturnedForAdditionalAssets = [];
        this.fileListToBeReturnedForFuneralBill = [];
        this.fileListToBeReturnedForMedicalBill = [];
        this.fileListToBeReturnedForBillCopies = [];
        this.fileListToBeReturnedForOtherBillCopies = [];
        this.fileListToBeReturnedForAltaStatement = [];
        this.fileListToBeReturnedForExpensesAndReceiptsStatement = [];
        this.fileListToBeReturnedForLawFirmExpensesStatement = [];
        this.fileListToBeReturnedForAnyOtherDocumentStatement = [];


        this.bankStatementDocumentName = matterName + "_Bank_Statement";
        this.bankStatmentsdocumentType = AttachmentType.AccountingBankStatement;

        this.mortgageStatementDocumentName = matterName + "_Mortgage_Statement";
        this.mortgageStatmentsdocumentType = AttachmentType.MortgageStatement;

        this.investestmentStatementDocumentName = matterName + "_Investestment_Statement";
        this.investestmentStatmentsdocumentType = AttachmentType.InvestmentStatementAccounts;

        this.retirementStatementDocumentName = matterName + "_Retirement_Statement";
        this.retirementStatmentsdocumentType = AttachmentType.RetirementAccountStatementAccounts;

        this.vehicleTilesStatementDocumentName = matterName + "_VehicleTiles_Statement";
        this.vehicleTilesStatmentsdocumentType = AttachmentType.VehicleTiles;


        this.lifeInsuranceStatementDocumentName = matterName + "_LifeInsurance_Statement";
        this.lifeInsuranceStatmentsdocumentType = AttachmentType.LifeInsurancePolicyAccounts;

        this.additionalAssetStatementDocumentName = matterName + "_AdditionalAsset_Statement";
        this.additionalAssetStatmentsdocumentType = AttachmentType.AdditionalAssetAccounts;


        this.funeralBillsStatementDocumentName = matterName + "_FunneralBills_Statement";
        this.funeralBillsStatmentsdocumentType = AttachmentType.FuneralBillAndPaymentAccounts;


        this.medicalBillsStatementDocumentName = matterName + "_MedicalBills_Statement";
        this.medicalBillsStatmentsdocumentType = AttachmentType.MedicalBillAndPaymentAccounts;


        this.otherBillsStatementDocumentName = matterName + "_OtherBills_Statement";
        this.otherBillsStatmentsdocumentType = AttachmentType.OtherBillAccounts;


        this.altaStatementForHouseSaleDocumentName = matterName + "_Alta_Statement";
        this.altaStatementForHouseSaleDocumentType = AttachmentType.ALTAStatementForHouseSale;

        this.expensesAndReceiptsStatementForHouseSaleDocumentName = matterName + "_Expenses_And_Receipts_Statement";
        this.expensesAndReceiptsStatementForHouseSaleDocumentType = AttachmentType.ExpensesAndReceiptsFromFiduciaryBeneficiary;


        this.lawFirmExpensesStatementForHouseSaleDocumentName = matterName + "_Law_Firm_Expenses_Statement";
        this.lawFirmExpensesStatemenForHouseSaleDocumentType = AttachmentType.LawFirmInvoiceAndAttorneyFees;

        this.anyOtherDocumentName = matterName + "_any_Other_Statement";
        this.anyOtherDocumentType = AttachmentType.anyOtherDocument;
    }

    ngOnInit(): void {

        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;

        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.getAccountingSurveyDocumentsByFetch();
    }


    getDocumentName(getDocumentName: string, index: string) {
        return this.name
    }



    async isFullyAttempted(): Promise<boolean> {
        return true;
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
            selectedRoute: 'accounting-documents',
            isNavigateToNext: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep + 1);
    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'accounting-documents',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }

    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }

    confirmPopUp(): void {
        const dialogRef = this.dialog.open(ConfirmPopUpComponent, {
            width: '600px',
            height: '300px',
            data: {
                isFromLawFirm: this.isFromLawFirm // Pass isFromLawFirm to the dialog
            }

        });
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

    async saveAccountingSurveyByFetch() {

        this.accountingSurvey.documents = [];
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForBankStatement, ...this.fileListToBeReturnedForAltaStatement, ...this.fileListToBeReturnedForExpensesAndReceiptsStatement,
            ...this.fileListToBeReturnedForLawFirmExpensesStatement, ...this.fileListToBeReturnedForAnyOtherDocumentStatement)

        const model = this.accountingSurvey;
        model.documentKey = this.surveyModal.documentKey;
        this.loader.setLoading(true);
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId
            },
            body: JSON.stringify({
                query: SAVE_ACCOUTNING_SURVERY,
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


    deleteFile(i: number, fileName: string, documentType: number) {

        if (confirm("Are you sure to delete the file " + fileName)) {

            if (documentType == 1) {
                this.fileListToBeReturnedForBankStatement.splice(i, 1);
            }
            else if (documentType == 2) {
                this.fileListToBeReturnedForAltaStatement.splice(i, 1);
            }
            else if (documentType == 3) {
                this.fileListToBeReturnedForExpensesAndReceiptsStatement.splice(i, 1);
            }
            else if (documentType == 4) {
                this.fileListToBeReturnedForLawFirmExpensesStatement.splice(i, 1);
            }
            else if (documentType == 5) {
                this.fileListToBeReturnedForAnyOtherDocumentStatement.splice(i, 1);
            }
            this.accountingSurvey.documents = [];
            this.accountingSurvey.documents.push(...this.fileListToBeReturnedForBankStatement, ...this.fileListToBeReturnedForAltaStatement, ...this.fileListToBeReturnedForExpensesAndReceiptsStatement,
                ...this.fileListToBeReturnedForLawFirmExpensesStatement, ...this.fileListToBeReturnedForAnyOtherDocumentStatement)
            this.saveAccountingSurveyByFetch();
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


    async addItemBankStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForBankStatement = [];
        this.fileListToBeReturnedForBankStatement = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForBankStatement);
        
        // Wait for all uploads to complete before saving
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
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
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemMortatageStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForAltaStatement = [];
        this.fileListToBeReturnedForAltaStatement = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForAltaStatement);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemAltaStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForMortgage = [];
        this.fileListToBeReturnedForMortgage = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForMortgage);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemExpensesAndReceiptsStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForMortgage = [];
        this.fileListToBeReturnedForMortgage = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForExpensesAndReceiptsStatement);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemLawFirmExpensesStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForLawFirmExpensesStatement = [];
        this.fileListToBeReturnedForLawFirmExpensesStatement = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForLawFirmExpensesStatement);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }


    async addItemInvestestmentStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForInvestment = [];
        this.fileListToBeReturnedForInvestment = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForInvestment);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemRetirementStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForRetirement = [];
        this.fileListToBeReturnedForRetirement = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForRetirement);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemLifeInsuranceStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForLifeInsurance = [];
        this.fileListToBeReturnedForLifeInsurance = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForLifeInsurance);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemVehicleTilesStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForVehicleTiles = [];
        this.fileListToBeReturnedForVehicleTiles = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForVehicleTiles);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemAnyOtherStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForAnyOtherDocumentStatement = [];
        this.fileListToBeReturnedForAnyOtherDocumentStatement = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForAnyOtherDocumentStatement);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemAdditionalAssetStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForAdditionalAssets = [];
        this.fileListToBeReturnedForAdditionalAssets = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForAdditionalAssets);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemFuneralBillsStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForFuneralBill = [];
        this.fileListToBeReturnedForFuneralBill = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForFuneralBill);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemMedicalBillsStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForMedicalBill = [];
        this.fileListToBeReturnedForMedicalBill = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForMedicalBill);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }

    async addItemOtherBillsStatement(newItem: IAttachment[]) {
        this.fileListToBeReturnedForOtherBillCopies = [];
        this.fileListToBeReturnedForOtherBillCopies = (newItem);
        this.accountingSurvey.documents.push(...this.fileListToBeReturnedForOtherBillCopies);
        
        const uploadsCompleted = await this.waitForUploadsToComplete(newItem);
        if (uploadsCompleted) {
            this.saveAccountingSurveyByFetch();
        } else {
            this.toast = {
                message: 'Some files may still be uploading. Please wait and try again if documents are missing.',
                title: 'Warning',
                type: 'warning',
                ic: { timeOut: 4000, closeButton: true, } as IndividualConfig,
            };
            this.toastr.warning(this.toast.message, this.toast.title, this.toast.ic);
            this.saveAccountingSurveyByFetch();
        }
    }
    async getAccountingSurveyDocumentsByFetch() {

        const matterIdSplitted = this.surveyModal.documentKey?.split('_');
        if (this.apiUrl == null) {
            window.location.reload();
        }
        else {
            this.loader.setLoadingData(true);
        }
        if (matterIdSplitted != undefined) {


            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this.tenantId
                },
                body: JSON.stringify({
                    query: Get_ACCOUNTING,
                    variables: {
                        id: matterIdSplitted[1],
                    },
                })
            })
            const rsponseBody = await response.json();
            if (rsponseBody.data != null && rsponseBody.data.accountSurvey != null) {
                this.accountingSurvey = rsponseBody.data.accountSurvey;
                if (this.accountingSurvey.documents.length > 0) {
                    this.fileListToBeReturnedForBankStatement = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.AccountingBankStatement);
                    this.fileListToBeReturnedForMortgage = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.MortgageStatement);
                    this.fileListToBeReturnedForInvestment = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.InvestmentStatementAccounts);
                    this.fileListToBeReturnedForRetirement = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.RetirementAccountStatementAccounts);
                    this.fileListToBeReturnedForVehicleTiles = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.VehicleTiles);
                    this.fileListToBeReturnedForLifeInsurance = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.LifeInsurancePolicyAccounts);
                    this.fileListToBeReturnedForAdditionalAssets = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.AdditionalAssetAccounts);
                    this.fileListToBeReturnedForFuneralBill = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.FuneralBillAndPaymentAccounts);
                    this.fileListToBeReturnedForMedicalBill = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.MedicalBillAndPaymentAccounts);
                    this.fileListToBeReturnedForOtherBillCopies = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.OtherBillAccounts);
                    this.fileListToBeReturnedForAltaStatement = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.ALTAStatementForHouseSale);
                    this.fileListToBeReturnedForExpensesAndReceiptsStatement = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.ExpensesAndReceiptsFromFiduciaryBeneficiary);
                    this.fileListToBeReturnedForLawFirmExpensesStatement = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.LawFirmInvoiceAndAttorneyFees);
                    this.fileListToBeReturnedForAnyOtherDocumentStatement = this.accountingSurvey.documents.filter((x: IAttachment) => x.uploadType == AttachmentType.anyOtherDocument);
                }
                this.loader.setLoadingData(false);
            }
        }

    }
}


