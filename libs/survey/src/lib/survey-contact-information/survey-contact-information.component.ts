/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-inferrable-types */
import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { IMatterModel, IStepperModel, ISurveyContactAddressModel, ISurveyContactEmailModel, ISurveyContactPhonesModel, ISurveyModel, IAttachment, IS3BucketModel, IDownloadModel } from '../model/api.interface';
import { SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { SurveyType } from '../model/constant.config';
import { AttachmentType } from '../model/AttachmentType';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { LoaderService } from '../service/loader.service';
import { QuestionAttemptedService } from '../service/question-attempted.service';
import { SearchableDropdownComponent } from '../searchable-dropdown/searchable-dropdown.component';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';
import { NumericDirective } from '../directives/numeric.directive';
import { ZipcodeValidators } from '../directives/zipcode.validators';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { UploadService } from '../service/upload.service';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';


@Component({
    selector: 'app-survey-contact-information',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, FormsModule, MatDatepickerModule, MatNativeDateModule, NgxMaskDirective, SearchableDropdownComponent, NumericDirective, FileUploadComponent, MatDialogModule],
    providers: [
        provideNgxMask(),
    ],
    templateUrl: './survey-contact-information.component.html',
    styleUrls: ['./survey-contact-information.component.scss'],
})
export class SurveyContactInformationComponent implements OnInit, OnChanges {
    countyList: OptionList[] = [];
    isContactDisabled: boolean;
    isSubmitted: boolean;
    tenantId: string;
    apiUrl!: string;
    maxDate: Date;
    toast!: any;
    isValid: boolean[];
    isEmailValid: boolean[];
    isValidPhoneNumber: boolean[];
    isPhoneNumberTypeValid: boolean[];
    isPhoneNumberEnabled: boolean[];
    isEmailEnabled: boolean[];
    isCountyEnabled: boolean[];
    isNameEnabled: boolean;
    isAddressEnabled: boolean[];
    ssnNumberOriginal: string;
    expression: RegExp;
    @Input() steps: IStepperModel[] = [];
    @Input() activeStep = 0;
    @Input() surveyTypeId = '';
    @Input() surveyModal = {} as ISurveyModel;
    @Input() matterModal = {} as IMatterModel;
    @Input() isFromLawFirm: boolean = false;
    @Input() currentTab: string = '';
    @Input() isReadOnlyMode: boolean = false;
    @Input() s3BucketModel = {} as IS3BucketModel;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Output() emitStepComplete = new EventEmitter<number>();
    isDataSaved: boolean;
    isZipCodeLength: boolean[];
    public surveyType: typeof SurveyType = SurveyType;
    photoIdFileList: IAttachment[];
    photoIdDocumentType: string;
    photoIdDocumentName: string;
    index: string;
    format: string;
    constructor(private toastr: ToastrService, private loader: LoaderService, private _questionAttempted: QuestionAttemptedService, private _dateUtils: DateUtilsService, private dialog: MatDialog, private _uploadService: UploadService) {
        this.isContactDisabled = false;
        this.isZipCodeLength = [];
        this.ssnNumberOriginal = "";
        this.isValid = [];
        this.isEmailValid = [];
        this.isValidPhoneNumber = [];
        this.isPhoneNumberTypeValid = [];
        this.isEmailEnabled = [];
        this.isCountyEnabled = [];
        this.isAddressEnabled = [];
        this.isPhoneNumberEnabled = [];
        this.isNameEnabled = true;
        this.isDataSaved = false;
        this.expression = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
        this.maxDate = new Date();
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
        this.tenantId = '';
        this.isSubmitted = false;
        this.photoIdFileList = [];
        this.photoIdDocumentType = AttachmentType.PhotoId;
        this.photoIdDocumentName = '_Photo_ID';
        this.index = '0';
        this.format = 'image/png, image/gif, image/jpeg, .pdf, .docx,.doc,application/pdf';
    }

    ngOnInit(): void {
        const model2 = this.surveyModal;
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.countyNameDropDown();
        this.settingValueOfEmptyList();
        this.currentStep();
        this.checkForAddresses();
        this.checkingForMatterStage();
        this.initializePhotoIdFiles();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['surveyModal'] && !changes['surveyModal'].firstChange) {
            this.initializePhotoIdFiles();
        }
    }

    initializePhotoIdFiles(): void {
        if (this.surveyModal.decedentContactInformation.photoIdDocuments && this.surveyModal.decedentContactInformation.photoIdDocuments.length > 0) {
            this.photoIdFileList = this.surveyModal.decedentContactInformation.photoIdDocuments.filter((x: IAttachment) => x.uploadType == AttachmentType.PhotoId);
        } else {
            this.photoIdFileList = [];
        }
        const matterName = localStorage.getItem('matterName');
        this.photoIdDocumentName = matterName + this.photoIdDocumentName;
    }

    addPhotoIdItem(newItem: IAttachment[]): void {
        if (!this.surveyModal.decedentContactInformation.photoIdDocuments) {
            this.surveyModal.decedentContactInformation.photoIdDocuments = [];
        }
        this.surveyModal.decedentContactInformation.photoIdDocuments = newItem;
        this.photoIdFileList = newItem;
    }

    deletePhotoIdFile(i: number, fileName: string): void {
        if (confirm('Are you sure to delete the file ' + fileName)) {
            this.photoIdFileList.splice(i, 1);
            this.surveyModal.decedentContactInformation.photoIdDocuments = this.photoIdFileList;
            // Passing false param for - isNavigating to next step
            this.saveOpeningSurveyByFetch(false);
        }
    }

    downloadPhotoIdFile(key: string, fileName: string): void {
        if (!key) {
            window.open(this.photoIdFileList[0].docUrl, '_blank');
            return;
        }
        this.loader.setFileLoading(true);
        this._uploadService.downloadFile(key, this.s3BucketModel).then(response => {
            const uint8Array = response.Body;
            const blob = new Blob([uint8Array]);
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(blob);
            downloadLink.download = fileName;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            this.loader.setFileLoading(false);
        }).catch(error => {
            console.error('Error downloading file:', error);
            this.loader.setFileLoading(false);
        });
    }

    viewPhotoIdDoc(file: IAttachment): void {
        const downloadModel = new IDownloadModel();
        downloadModel.file = file;
        downloadModel.s3BucketModel = this.s3BucketModel;
        const dialogRef = this.dialog.open(FileViewerComponent, {
            width: '700px',
            height: '700px',
            data: { downloadModel },
        });
        dialogRef.afterClosed().subscribe((result) => {
            if (!result) {
                window.self.close();
            }
        });
    }

    onImageError(event: Event): void {
        const img = event.target as HTMLImageElement;
        img.style.display = 'none';
    }

    goToNextStep(): void {
        this.emitStepChange.emit(this.activeStep + 1);
    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: this.currentTab,
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }
    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }

    

    addNewEmail(): void {
        let isEmpty = false;
        this.surveyModal.decedentContactInformation.emails?.find(x => x.emailAddress?.length != 0 && x.type?.length != 0 ? isEmpty = false : isEmpty = true);

        if (isEmpty) {
            return
        } else {
            this.surveyModal.decedentContactInformation.emails?.push(new ISurveyContactEmailModel());
            this.isEmailEnabled[0] = false;
            this.isEmailValid.push(true);
            this.isValid.push(true);
            this.isEmailEnabled[this.isEmailEnabled.length] = true;
        }
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
        }
    }

    onChangeEmailPrimary(index: number) {

        this.surveyModal.decedentContactInformation.emails?.forEach((x: ISurveyContactEmailModel, idx: number) => {
            if (idx !== index) {
                x.isPrimary = false;
            }
        });
    }

    onAddNewAddress(): void {

        let isEmpty = false;
        this.surveyModal.decedentContactInformation.addresses?.find(x => x.streetAddress1?.length != 0 && x.city?.length != 0 && x.state?.length != 0 && x.zipCode?.length != 0 ? isEmpty = false : isEmpty = true);

        if (isEmpty) {
            return
        } else {
            this.surveyModal.decedentContactInformation.addresses?.push(new ISurveyContactAddressModel());
            this.isAddressEnabled.push(true);
        }
    }

    onChangeAddressPrimary(index: number) {
        this.surveyModal.decedentContactInformation.addresses?.forEach((x: ISurveyContactAddressModel, idx: number) => {
            if (idx !== index) {
                x.isPrimary = false;
            }
        });
    }

    onAddNewPhone(): void {
        let isEmpty = false;
        this.surveyModal.decedentContactInformation.phoneNumbers?.find(x => x.phoneNumber?.length != 0 ? isEmpty = false : isEmpty = true);

        if (isEmpty) {
            return
        } else {
            this.surveyModal.decedentContactInformation.phoneNumbers?.push(new ISurveyContactPhonesModel());
            this.isPhoneNumberTypeValid.push(false);
            this.isValidPhoneNumber.push(false);
            this.isPhoneNumberEnabled.push(true);
        }
    }

    onChangePhonePrimary(index: number) {
        this.surveyModal.decedentContactInformation.phoneNumbers?.forEach((x: ISurveyContactPhonesModel, idx: number) => {
            if (idx !== index) {
                x.isPrimary = false;
            }
        });
    }

    onContactFormSubmit(form: NgForm): void {
        if (form.invalid) {
            return;
        } else {
            this.saveOpeningSurveyByFetch();
        }
    }


    async saveOpeningSurveyByFetch(isNavigateToNext:boolean = true): Promise<void> {
        this.isSubmitted = true;
        const isValid = await this.isFormValid();
        let isEmptyPhoneNumber = false;
        let isEmptyPhoneNumberType = true;
        

        this.surveyModal.decedentContactInformation.phoneNumbers?.find(x => x.phoneNumber?.length != 0 ? isEmptyPhoneNumber = false : isEmptyPhoneNumber = true);

        this.isPhoneNumberTypeValid = [];
        this.surveyModal.decedentContactInformation.phoneNumbers?.forEach((x: ISurveyContactPhonesModel, idx: number) => {
            if (x.type == "") {
                this.isPhoneNumberTypeValid.push(false);
            }
            else {
                this.isPhoneNumberTypeValid.push(true);
            }
        });

        this.isPhoneNumberTypeValid.find(x => x == false ? isEmptyPhoneNumberType = true : isEmptyPhoneNumberType = false);

        if (isEmptyPhoneNumber || isEmptyPhoneNumberType) {
            this.toast = {
                message: 'Error in Saving Data!',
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
            return;
        }
        if (isValid) {
            if (await this.isFullyAttempted()) {
                localStorage.setItem("isStepCompleted", "2");
                this.emitStepComplete.emit(1);
            }
            else {
                localStorage.setItem("isStepCompleted", "0");
                this.emitStepComplete.emit(1);
            }
            
            this.isSubmitted = false;
            this.toast = {
                message: 'Survey Updated Successfully!',
                title: 'Success',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };


            this.loader.setLoading(true);
            const model = this.surveyModal;
            
            // Format dateOfBirth for storage before API call
            if (model.decedentContactInformation.dateOfBirth && model.decedentContactInformation.dateOfBirth !== "") {
                model.decedentContactInformation.dateOfBirth = this._dateUtils.formatDateForStorage(model.decedentContactInformation.dateOfBirth);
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
            if (rsponseBody.data != null) {
                this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
                this.toastr.success(
                    this.toast.message,
                    this.toast.title,
                    this.toast.ic,
                );
                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
                
                const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                    selectedRoute: this.currentTab,
                    isNavigateToNext: isNavigateToNext
                } });
                window.dispatchEvent(customEvent);
                if (this.isSubmitted) {
                    this.goToNextStep();
                }

            }
            else {
                this.loader.setLoading(false);
                this.toast = {
                    message: 'Error in Saving Data!',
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
        else {
            this.loader.setLoading(false);
            this.toast = {
                message: 'Please fill out all required fields before submitting. Thank you!',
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

    async checkForAddresses() {
        this.surveyModal.decedentContactInformation.firstName = this.surveyModal.decedentContactInformation.firstName?.trim();
        this.surveyModal.decedentContactInformation.middleName = this.surveyModal.decedentContactInformation.middleName?.trim();
        this.surveyModal.decedentContactInformation.lastName = this.surveyModal.decedentContactInformation.lastName?.trim();

        this.surveyModal.decedentContactInformation.addresses?.forEach((x: ISurveyContactAddressModel, i: number) => {
            x.streetAddress1 = x.streetAddress1?.trim(); // Trim spaces
            x.city = x.city?.trim(); // Trim spacess
            if (x.zipCode && x.zipCode.length < 5) {
                this.isZipCodeLength[i] = false;
            } else {
                this.isZipCodeLength[i] = true;
            }
        });
    }


    async isFullyAttempted(): Promise<boolean> {
        return this._questionAttempted.checkForContactInformation(this.surveyModal.decedentContactInformation);
    }
    async isFormValid(): Promise<boolean> {
        let isValid = true;
        const surveyContactInformation = this.surveyModal.decedentContactInformation;
        const emails = surveyContactInformation.emails;


        this.surveyModal.decedentContactInformation.addresses?.forEach((x: ISurveyContactAddressModel, i: number) => {

            // Zipcode is optional, but if provided must be at least 5 characters
            if (x.zipCode && x.zipCode.length < 5) {
                this.isZipCodeLength[i] = false;
                isValid = false;
            } else {
                this.isZipCodeLength[i] = true;
            }
        });

        emails?.forEach((x: ISurveyContactEmailModel, idx: number) => {
            if (isValid) {
                if (x.type == null) {
                    this.isValid[idx] = false;
                    isValid = false;
                    return;
                }
                else {
                    this.isValid[idx] = true;
                    isValid = true;
                }
                if (x.emailAddress == null) {
                    this.isValid[idx] = false;
                    isValid = false;
                    return;
                }
                else if (x.emailAddress != null) {
                    this.isValid[idx] = this.expression.test(x.emailAddress);
                    isValid = this.expression.test(x.emailAddress);
                    if (!isValid) { return };
                }
            }
        });

        return isValid;
    }

    async isEmailFormValid(item: any): Promise<boolean> {

        return true;
    }
    async settingValueOfEmptyList() {

        if (this.surveyModal.decedentContactInformation.firstName == null || this.surveyModal.decedentContactInformation.firstName == '') {
            this.surveyModal.decedentContactInformation.firstName = this.matterModal.client?.firstName;
            this.surveyModal.decedentContactInformation.lastName = this.matterModal.client?.lastName;
            this.surveyModal.decedentContactInformation.middleName = this.matterModal.client?.middleName;
                this.surveyModal.decedentContactInformation.dateOfBirth = this.matterModal.client?.dateOfBirth;
            if (!this.isFromLawFirm) {
                this.isNameEnabled = false;
            }
            else {
                this.isNameEnabled = true;
            }
        }
        if (!this.isFromLawFirm) {
            this.isNameEnabled = false;
        }
        else {
            this.isNameEnabled = true;
        }
        if (this.surveyModal.decedentContactInformation.emails?.length == 0) {
            this.surveyModal.decedentContactInformation.emails.push({ "emailAddress": this.matterModal.client?.emailAddress, "type": "Personal", "isPrimary": true })
            this.isEmailValid.push(true);
            this.isValid.push(true);
            if (!this.isFromLawFirm) {
                this.isEmailEnabled.push(true);
            }
            else {
                this.isEmailEnabled.push(false);
            }
        }

        else {
            this.surveyModal.decedentContactInformation.emails?.forEach((x: ISurveyContactEmailModel, idx: number) => {
                if (x.emailAddress == this.matterModal.client?.emailAddress) {
                    if (!this.isFromLawFirm)
                        this.isEmailEnabled.push(false);
                    else
                        this.isEmailEnabled.push(true);
                }
                else {
                    this.isEmailValid.push(true);
                }
                this.isEmailValid.push(true);
                if (x.type != "")
                    this.isValid.push(true);
                else
                    this.isValid.push(false);
            });
        }

        if (this.surveyModal.decedentContactInformation.addresses?.length == 0) {
            this.isAddressEnabled.push(true);
            this.surveyModal.decedentContactInformation.addresses.push({ "streetAddress1": this.matterModal.client?.streetAddress, "country": "US", "city": this.matterModal.client?.city, "county": this.matterModal.client?.county ? this.matterModal.client?.county : 'Franklin', "state": this.matterModal.client?.state, "postalOffice": this.matterModal.client?.postalOffice, "zipCode": this.matterModal.client?.zipCode, "isPrimary": true, "addressType": "home" })
        }
        else {
            this.surveyModal.decedentContactInformation.addresses?.forEach((x: ISurveyContactAddressModel, idx: number) => {
                if (!this.isFromLawFirm && x.city == this.matterModal.client?.city && x.state == this.matterModal.client?.state && x.country == this.matterModal.client?.country && x.streetAddress1 == this.matterModal.client?.streetAddress && x.zipCode == this.matterModal.client?.zipCode && x.county == this.matterModal.client?.county) {
                    this.isAddressEnabled.push(false);
                }
                else {
                    this.isAddressEnabled.push(true);
                }
            });
        }

        if (this.surveyModal.decedentContactInformation.phoneNumbers?.length == 0) {
            this.surveyModal.decedentContactInformation.phoneNumbers.push({ "phoneNumber": this.matterModal.client?.primaryPhoneNumber, "type": "mobile", "isPrimary": true });
            this.isPhoneNumberTypeValid.push(false);
            this.isValidPhoneNumber.push(true);
            this.isPhoneNumberEnabled.push(false);
        }
        else {

            this.surveyModal.decedentContactInformation.phoneNumbers?.forEach((x: ISurveyContactPhonesModel, idx: number) => {
                if (x.type == "") {
                    this.isPhoneNumberTypeValid.push(false);
                }
                else {
                    this.isPhoneNumberTypeValid.push(true);
                }
                this.isValidPhoneNumber.push(true);
                if (!this.isFromLawFirm && x.phoneNumber == this.matterModal.client?.primaryPhoneNumber) {
                    this.isPhoneNumberEnabled.push(false);
                }
                else {
                    this.isPhoneNumberEnabled.push(true);
                }
            });
        }
    }

    async removeIndex(index: number) {

        if (this.surveyModal.decedentContactInformation.emails?.length == 1) {
            return;
        }
        const contactInformation = this.surveyModal.decedentContactInformation != undefined && this.surveyModal.decedentContactInformation.emails != undefined && this.surveyModal.decedentContactInformation.emails[index] != undefined ? this.surveyModal.decedentContactInformation.emails[index] : null;

        if (contactInformation != null && contactInformation.isPrimary) {
            this.toast = {
                message: 'Primary Email Cannot be Deleted!',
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
            return;
        }
        this.surveyModal.decedentContactInformation.emails?.splice(index, 1);
        this.isEmailEnabled.splice(index, 1);
        this.isValid?.splice(index, 1);
    }

    async removeAddress(index: number) {
        if (this.surveyModal.decedentContactInformation.addresses?.length == 1) {
            return;
        }
        this.surveyModal.decedentContactInformation.addresses?.splice(index, 1);
        this.isAddressEnabled.splice(index, 1);
    }

    async removePhoneNumber(index: number) {
        if (this.surveyModal.decedentContactInformation.phoneNumbers?.length == 1) {
            return;
        }
        this.surveyModal.decedentContactInformation.phoneNumbers?.splice(index, 1);
        this.isValidPhoneNumber.splice(index, 1);
        this.isPhoneNumberTypeValid.splice(index, 1);
        this.isPhoneNumberEnabled.splice(index, 1);
        if (this.surveyModal.decedentContactInformation.phoneNumbers?.length == 1) {
            if (this.isPhoneNumberEnabled.length == 1) {
                this.isPhoneNumberEnabled[0] = true;
            }
        }
    }

    async onFocusOutEventEmailAddress(item: ISurveyContactEmailModel, index: number) {
        if (item.type != "") {
            this.isValid[index] = true;
        }
        else {
            this.isValid[index] = false;
        }
        this.isEmailValid[index] = this.expression.test(item.emailAddress!);
        return this.expression.test(item.emailAddress!);
    }

    async onFocusOutEventForPhoneNumber(item: ISurveyContactPhonesModel, index: number) {
        if (item.type == "") {
            this.isPhoneNumberTypeValid[index] = false;
        }
        else {
            this.isPhoneNumberTypeValid[index] = true;
        }
        this.isValidPhoneNumber[index] = item.phoneNumber?.length === 10;
        return this.isValidPhoneNumber[index] = item.phoneNumber?.length === 10;
    }


    zipCodeValue(i: number, text: any) {
        // this.isZipCodeRequired[i] = false;
        this.isZipCodeLength[i] = false;
        
        if (text.length < 5) {
            this.isZipCodeLength[i] = false;
        } else {
            this.isZipCodeLength[i] = true;
        }
    }

    async checkingForMatterStage() {

        const isFromLawFirm = localStorage.getItem("isFromLawFirm") == "true";
        const stage = localStorage.getItem("stage");
        const surveyTypeId = localStorage.getItem("surveyTypeId");

        if ((stage == 'Accounting' || stage == 'Asset Transfer') && surveyTypeId == 'inventory' && !(isFromLawFirm)) {
            this.isContactDisabled = false;
        }
        else {
            this.isContactDisabled = true;
        }
    }

    countyNameDropDown() {
        this.countyList.push({ option: "Adams", value: "Adams" });
        this.countyList.push({ option: "Allen", value: "Allen" });
        this.countyList.push({ option: "Ashland", value: "Ashland" });
        this.countyList.push({ option: "Ashtabula", value: "Ashtabula" });
        this.countyList.push({ option: "Athens", value: "Athens" });
        this.countyList.push({ option: "Auglaize", value: "Auglaize" });
        this.countyList.push({ option: "Belmont", value: "Belmont" });
        this.countyList.push({ option: "Brown", value: "Brown" });
        this.countyList.push({ option: "Butler", value: "Butler" });
        this.countyList.push({ option: "Carroll", value: "Carroll" });
        this.countyList.push({ option: "Champaign", value: "Champaign" });
        this.countyList.push({ option: "Clark", value: "Clark" });
        this.countyList.push({ option: "Clermont", value: "Clermont" });
        this.countyList.push({ option: "Clinton", value: "Clinton" });
        this.countyList.push({ option: "Columbiana", value: "Columbiana" });
        this.countyList.push({ option: "Coshocton", value: "Coshocton" });
        this.countyList.push({ option: "Crawford", value: "Crawford" });
        this.countyList.push({ option: "Cuyahoga", value: "Cuyahoga" });
        this.countyList.push({ option: "Darke", value: "Darke" });
        this.countyList.push({ option: "Defiance", value: "Defiance" });
        this.countyList.push({ option: "Delaware", value: "Delaware" });
        this.countyList.push({ option: "Erie", value: "Erie" });
        this.countyList.push({ option: "Fairfield", value: "Fairfield" });
        this.countyList.push({ option: "Fayette", value: "Fayette" });
        this.countyList.push({ option: "Franklin", value: "Franklin" });
        this.countyList.push({ option: "Fulton", value: "Fulton" });
        this.countyList.push({ option: "Gallia", value: "Gallia" });
        this.countyList.push({ option: "Geauga", value: "Geauga" });
        this.countyList.push({ option: "Greene", value: "Greene" });
        this.countyList.push({ option: "Guernsey", value: "Guernsey" });
        this.countyList.push({ option: "Hamilton", value: "Hamilton" });
        this.countyList.push({ option: "Hancock", value: "Hancock" });
        this.countyList.push({ option: "Hardin", value: "Hardin" });
        this.countyList.push({ option: "Harrison", value: "Harrison" });
        this.countyList.push({ option: "Henry", value: "Henry" });
        this.countyList.push({ option: "Highland", value: "Highland" });
        this.countyList.push({ option: "Hocking", value: "Hocking" });
        this.countyList.push({ option: "Holmes", value: "Holmes" });
        this.countyList.push({ option: "Huron", value: "Huron" });
        this.countyList.push({ option: "Jackson", value: "Jackson" });
        this.countyList.push({ option: "Jefferson", value: "Jefferson" });
        this.countyList.push({ option: "Knox", value: "Knox" });
        this.countyList.push({ option: "Lake", value: "Lake" });
        this.countyList.push({ option: "Lawrence", value: "Lawrence" });
        this.countyList.push({ option: "Licking", value: "Licking" });
        this.countyList.push({ option: "Logan", value: "Logan" });
        this.countyList.push({ option: "Lorain", value: "Lorain" });
        this.countyList.push({ option: "Lucas", value: "Lucas" });
        this.countyList.push({ option: "Madison", value: "Madison" });
        this.countyList.push({ option: "Mahoning", value: "Mahoning" });
        this.countyList.push({ option: "Marion", value: "Marion" });
        this.countyList.push({ option: "Medina", value: "Medina" });
        this.countyList.push({ option: "Meigs", value: "Meigs" });
        this.countyList.push({ option: "Mercer", value: "Mercer" });
        this.countyList.push({ option: "Miami", value: "Miami" });
        this.countyList.push({ option: "Monroe", value: "Monroe" });
        this.countyList.push({ option: "Montgomery", value: "Montgomery" });
        this.countyList.push({ option: "Morgan", value: "Morgan" });
        this.countyList.push({ option: "Morrow", value: "Morrow" });
        this.countyList.push({ option: "Muskingum", value: "Muskingum" });
        this.countyList.push({ option: "Noble", value: "Noble" });
        this.countyList.push({ option: "Ottawa", value: "Ottawa" });
        this.countyList.push({ option: "Paulding", value: "Paulding" });
        this.countyList.push({ option: "Perry", value: "Perry" });
        this.countyList.push({ option: "Pickaway", value: "Pickaway" });
        this.countyList.push({ option: "Pike", value: "Pike" });
        this.countyList.push({ option: "Portage", value: "Portage" });
        this.countyList.push({ option: "Preble", value: "Preble" });
        this.countyList.push({ option: "Putnam", value: "Putnam" });
        this.countyList.push({ option: "Richland", value: "Richland" });
        this.countyList.push({ option: "Ross", value: "Ross" });
        this.countyList.push({ option: "Sandusky", value: "Sandusky" });
        this.countyList.push({ option: "Scioto", value: "Scioto" });
        this.countyList.push({ option: "Seneca", value: "Seneca" });
        this.countyList.push({ option: "Shelby", value: "Shelby" });
        this.countyList.push({ option: "Stark", value: "Stark" });
        this.countyList.push({ option: "Summit", value: "Summit" });
        this.countyList.push({ option: "Trumbull", value: "Trumbull" });
        this.countyList.push({ option: "Tuscarawas", value: "Tuscarawas" });
        this.countyList.push({ option: "Union", value: "Union" });
        this.countyList.push({ option: "Van Wert", value: "Van Wert" });
        this.countyList.push({ option: "Vinton", value: "Vinton" });
        this.countyList.push({ option: "Warren", value: "Warren" });
        this.countyList.push({ option: "Washington", value: "Washington" });
        this.countyList.push({ option: "Wayne", value: "Wayne" });
        this.countyList.push({ option: "Williams", value: "Williams" });
        this.countyList.push({ option: "Wood", value: "Wood" });
        this.countyList.push({ option: "Wyandot", value: "Wyandot" });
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

}

export class OptionList {
    constructor() {
        this.option = "";
        this.value = "";
    }
    option: string;
    value: string;
}



