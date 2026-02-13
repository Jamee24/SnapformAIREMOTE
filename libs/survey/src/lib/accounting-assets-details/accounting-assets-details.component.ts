import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { AccountingSurvey, IAttachment, IDownloadModel, IMatterModel, IS3BucketModel, ISurveryVehicalDetailsModel, ISurveyValuableDetailsModel, IncomeData, NotSoldPersonalProperty, NotSoldRealProperty, OtherReceiptData, ReceiptData, SoldPersonalProperty, SoldRealProperty } from '../model/api.interface';
import { LoaderService } from '../service/loader.service';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { MultiSelectGroup } from '../accounting-expenses/accounting-expenses.component';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { SAVE_ACCOUTNING_SURVERY } from '../graphQL/mutation';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { AttachmentType } from '../model/AttachmentType';
import { UploadService } from '../service/upload.service';
import { MatDialog } from '@angular/material/dialog';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';
import { MAT_TOOLTIP_SCROLL_STRATEGY_FACTORY_PROVIDER, MatTooltipModule } from '@angular/material/tooltip';
export class values {
    constructor() {
        this.value = "";
        this.viewValue = "";
    }
    value: string;
    viewValue: string;
}

@Component({
    selector: 'app-accounting-assets-details',
    standalone: true,
    templateUrl: './accounting-assets-details.component.html',
    styleUrls: ['./accounting-assets-details.component.scss'],
    providers: [MAT_TOOLTIP_SCROLL_STRATEGY_FACTORY_PROVIDER],
    imports: [CommonModule, ReactiveFormsModule, FormsModule, MatDatepickerModule, MatNativeDateModule, MatInputModule, MatFormFieldModule, MatSelectModule, CommonModule, FormsModule,
        MatDatepickerModule,
        MatFormFieldModule, MatSelectModule, MatFormFieldModule,
        ReactiveFormsModule, FileUploadComponent, MatTooltipModule]
})


export class AccountingAssetsDetailsComponent implements OnInit {
    nameForPersonalProperty: string;
    nameForPersonalPropertyNotSold: string;
    nameForRealProperty: string;

    realEstateList: string[];
    totalAmountToString: string;
    totalAmount: number;
    receiptData: ReceiptData;
    toast: any;
    accoutingAssetForm!: FormGroup;
    @Input() s3BucketModel = {} as IS3BucketModel;
    @Input() activeStep = 0;
    @Input() surveyTypeId = '';
    @Input() surveyModal = {} as AccountingSurvey;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() matterModal = {} as IMatterModel;
    @Input() isReadOnlyMode = false;
    @Input() isFromUI = false;
    @Input() isFromLawFirm = false;
    isFormValid: boolean;
    isSubmitted: boolean;
    isDataSaved: boolean;
    apiUrl: string;
    tenantId: string;
    pokemonGroups: MultiSelectGroup[];
    pokemonGroup: MultiSelectGroup;
    personalPropertyNotSoldList: MultiSelectGroup[];
    personalPropertyNotSold: MultiSelectGroup;
    otherDebtsAndClaims: SoldPersonalProperty[];
    otherNoPersonalProprertySold: NotSoldPersonalProperty[];
    otherRealPropertySold: SoldRealProperty[];
    otherNoRealPropertySold: NotSoldRealProperty[];
    format: string;
    additionalIncomeTypeForPersonalProperty: string;
    additionalIncomeTypeForPersonalPropertyNotSold: string;
    additionalIncomeTypeForRealProperty: string;
    additionalIncomeTypeForMoreProperty: string;
    additionalIncomeTypeForRealPropertyNotSold: string;
    additionalIncomeTypeForIncome: string;

    fileListToBeReturnedForPersonalProperty: IAttachment[];
    fileListToBeReturnedForPersonalPropertyAddMore: IAttachment[];
    fileListToBeReturnedForPersonalPropertyNotSold: IAttachment[];
    fileListToBeReturnedForRealProperty: IAttachment[];
    fileListToBeReturnedForRealPropertyAddMore: IAttachment[];
    fileListToBeReturnedForRealPropertyNotSold: IAttachment[];
    fileListToBeReturnedForPersonalPropertyNotSoldAddMore: IAttachment[];
    fileListToBeReturnedForOtherReceipt: IAttachment[];

    nameForRealPropertyNotSold: string;
    nameForIncome: string;
    nameForOtherReceipt: string;
    vehicleList: ISurveryVehicalDetailsModel[] = [];
    valuablePersonalProperties: ISurveyValuableDetailsModel[] = [];

    constructor(private $fb: FormBuilder, private currencyPipe: CurrencyPipe, private loader: LoaderService, private toastr: ToastrService, private _uploadService: UploadService, private dialog: MatDialog, private _dateUtils: DateUtilsService) {
        this.otherRealPropertySold = [];
        this.otherNoRealPropertySold = [];
        this.realEstateList = [];
        this.totalAmount = 0;
        this.pokemonGroup = new MultiSelectGroup();
        this.pokemonGroups = [];
        this.personalPropertyNotSoldList = [];
        this.personalPropertyNotSold = new MultiSelectGroup();
        this.isSubmitted = false;
        this.isDataSaved = false;
        this.isFormValid = false;
        this.apiUrl = "";
        this.tenantId = "";
        this.otherDebtsAndClaims = [];
        this.otherNoPersonalProprertySold = [];
        this.receiptData = new ReceiptData();
        this.totalAmountToString = "";
        this.format = "image/png, image/gif, image/jpeg, .pdf, .docx,.doc,image/png, image/gif, image/jpeg, .pdf, .docx,.doc,application/pdf";
        this.additionalIncomeTypeForPersonalProperty = AttachmentType.PersonalPropertySold;
        this.additionalIncomeTypeForPersonalPropertyNotSold = AttachmentType.PersonalPropertyNotSold;
        this.additionalIncomeTypeForMoreProperty = AttachmentType.AdditionalProperty;
        this.additionalIncomeTypeForRealProperty = AttachmentType.RealPropertySold;
        this.additionalIncomeTypeForRealPropertyNotSold = AttachmentType.RealPropertyNotSold;
        this.additionalIncomeTypeForIncome = AttachmentType.Income;
        this.fileListToBeReturnedForPersonalProperty = [];
        this.fileListToBeReturnedForPersonalPropertyAddMore = [];
        this.fileListToBeReturnedForPersonalPropertyNotSold = [];
        this.fileListToBeReturnedForPersonalPropertyNotSoldAddMore = []

        this.fileListToBeReturnedForRealProperty = [];
        this.fileListToBeReturnedForRealPropertyAddMore = [];

        this.fileListToBeReturnedForRealPropertyNotSold = [];
        this.fileListToBeReturnedForOtherReceipt = [];

        const matterName = localStorage.getItem('matterName');
        this.nameForPersonalProperty = matterName + "_PersonalProperty";
        this.nameForPersonalPropertyNotSold = matterName + "_PersonalPropertyNotSold";
        this.nameForPersonalProperty = matterName + "_PersonalPropertyNotSold";
        this.nameForRealProperty = matterName + "_RealPropertySold"
        this.nameForRealPropertyNotSold = matterName + "_RealPropertyNotSold";
        this.nameForIncome = matterName + "_Income"
        this.nameForOtherReceipt = matterName + "_OtherReceipts";
        this.vehicleList = [];
        this.valuablePersonalProperties = [];

    }
    ngOnInit(): void {


        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;

        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;

        this.accoutingAssetForm = this.$fb.group({
            isIncome: [null],
            isNotSoldPersonalProperty: [null],
            isNotSoldRealProperty: [null],
            isOtherReceipt: [null],
            isSoldPersonalProperty: [null],
            isSoldRealProperty: [null],
            soldPersonalProperties: this.$fb.array([]),
            incomeList: this.$fb.array([]),
            notSoldRealProperties: this.$fb.array([]),
            notSoldPersonalProperties: this.$fb.array([]),
            receiptData: this.$fb.array([]),
            soldRealProperties: this.$fb.array([]),
        });

        if (this.surveyModal.receipts == null) {
            this.surveyModal.receipts = new ReceiptData();
            this.surveyModal.receipts.isIncome = null;
            this.surveyModal.receipts.isNotSoldPersonalProperty = null;
            this.surveyModal.receipts.isNotSoldRealProperty = null;
            this.surveyModal.receipts.isOtherReceipt = null;
            this.surveyModal.receipts.isSoldPersonalProperty = null;
            this.surveyModal.receipts.isSoldRealProperty = null;
        }

        if (this.matterModal != undefined) {
            this.vehicleList = this.matterModal.openingSurvey.decedentAssets.vehicalDetails;
            this.valuablePersonalProperties = this.matterModal.openingSurvey.decedentAssets.valuablePersonalProperties;
        }

        this.getMultiDropDownValues();
        this.getMultiDropDownValuesForNotSold();
        this.getRealEstateValues();

        this.populatePersonalPropertyFilled();
        this.populateNoPersonalPropertySoldFilled();
        this.populateRealPropertySoldFilled();
        this.populateNoRealPropertySoldFilled();
        this.populateIncomeFilled();
        this.populateReceiptFilled();
        this.checkForTotalAmount();
    }



    addPersonalPropertyDetails() {
        const attorneyFeessArray = this.accoutingAssetForm.get('soldPersonalProperties') as FormArray;
        attorneyFeessArray.push(this.createPersonalPropertyFormGroup(new SoldPersonalProperty()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("property")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
            control.get("soldDate")?.addValidators(Validators.required);
        });
    }


    createPersonalPropertyFormGroup(income: SoldPersonalProperty): FormGroup {
        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            description: [income.description],
            property: [income.property, [Validators.required]],
            propertyDocs: [income.propertyDocs],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            soldDate: [income.soldDate, [Validators.required]],
        });
    }




    addNoPersonalPropertyDetails() {
        const attorneyFeessArray = this.accoutingAssetForm.get('notSoldPersonalProperties') as FormArray;
        attorneyFeessArray.push(this.createNoPersonalPropertyFormGroup(new NotSoldPersonalProperty()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("property")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    createNoPersonalPropertyFormGroup(income: NotSoldPersonalProperty): FormGroup {
        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            description: [income.description],
            property: [income.property, [Validators.required]],
            propertyDocs: [income.propertyDocs],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            soldDate: [income.soldDate],
        });
    }




    getRealEstateValues() {
        this.matterModal.openingSurvey.decedentAssets.realEstates.forEach((propertyName) => {
            if (propertyName.streetAddress1 != undefined && !propertyName.isDrafted)
                this.realEstateList.push(propertyName.streetAddress1);

        });
    }

    getMultiDropDownValues() {
        this.pokemonGroup.name = "Vehicle";
        let values1: values;
        this.pokemonGroups = [];

        this.vehicleList.forEach((propertyName) => {
            values1 = new values();

            if (propertyName.type != undefined && !propertyName.isDrafted) {
                const value = propertyName.make + "( " + propertyName.type + ")";
                values1.value = value;
                values1.viewValue = value;
                this.pokemonGroup.options.push(values1);
            }
        });

        this.pokemonGroups.push(this.pokemonGroup);

        this.pokemonGroup = new MultiSelectGroup();
        this.pokemonGroup.name = "Personal Assets";
        let values2: values;

        this.valuablePersonalProperties.forEach((propertyName) => {
            values2 = new values();
            if (propertyName.propertyName != undefined && !propertyName.isDrafted) {
                const value = propertyName.propertyName;
                values2.value = value;
                values2.viewValue = value;
                this.pokemonGroup.options.push(values2);
            }
        });

        this.pokemonGroups.push(this.pokemonGroup);
    }



    getMultiDropDownValuesForNotSold() {
        this.pokemonGroup.name = "Vehicle";
        let values1: values;
        this.personalPropertyNotSoldList = [];

        this.vehicleList.forEach((propertyName) => {
            values1 = new values();

            if (propertyName.type != undefined && !propertyName.isDrafted) {
                const value = propertyName.make + "( " + propertyName.type + ")";
                values1.value = value;
                values1.viewValue = value;
                this.personalPropertyNotSold.options.push(values1);
            }
        });

        this.personalPropertyNotSoldList.push(this.pokemonGroup);

        this.personalPropertyNotSold = new MultiSelectGroup();
        this.personalPropertyNotSold.name = "Personal Assets";
        let values2: values;

        this.valuablePersonalProperties.forEach((propertyName) => {
            values2 = new values();
            if (propertyName.propertyName != undefined && !propertyName.isDrafted) {
                const value = propertyName.propertyName;
                values2.value = value;
                values2.viewValue = value;
                this.personalPropertyNotSold.options.push(values2);
            }
        });

        this.personalPropertyNotSoldList.push(this.pokemonGroup);
    }
    get soldPersonalPropertyForm() {
        return this.accoutingAssetForm.get('soldPersonalProperties') as FormArray;
    }

    get noSoldPersonalPropertyForm() {
        return this.accoutingAssetForm.get('notSoldPersonalProperties') as FormArray;
    }
    get soldRealPropertyForm() {
        return this.accoutingAssetForm.get('soldRealProperties') as FormArray;
    }

    get noSoldRealPropertyForm() {
        return this.accoutingAssetForm.get('notSoldRealProperties') as FormArray;
    }

    get incomeForm() {
        return this.accoutingAssetForm.get('incomeList') as FormArray;
    }

    get receiptForm() {
        return this.accoutingAssetForm.get('receiptData') as FormArray;
    }

    removechildernDetails(formDetails: any, index: number) {
        const vehicalDetailsArray = this.accoutingAssetForm.get(`${formDetails}`) as FormArray;
        vehicalDetailsArray.removeAt(index);
        this.checkForTotalAmount();
    }


    populateRealPropertySoldFilled() {
        this.accoutingAssetForm.controls["isSoldRealProperty"].patchValue(this.surveyModal.receipts.isSoldRealProperty);
        this.otherRealPropertySold = this.surveyModal.receipts.soldRealProperties.filter(x => x.isNewAdded == true);
        const oldAddeddSoldPersonalProperty = this.surveyModal.receipts.soldRealProperties.filter(x => x.isNewAdded == null || x.isNewAdded == false);

        const value = oldAddeddSoldPersonalProperty.map(Vehicle => this.createRealPropertyFormGroup(Vehicle));

        this.accoutingAssetForm.setControl('soldRealProperties', this.$fb.array(value));
    }

    private createRealPropertyFormGroup(income: SoldRealProperty): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            property: [income.property, [Validators.required]],
            soldDate: [income.soldDate, [Validators.required]],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            propertyDocs: [income.propertyDocs]
        });
    }

    populatePersonalPropertyFilled() {
        this.accoutingAssetForm.controls["isSoldPersonalProperty"].patchValue(this.surveyModal.receipts.isSoldPersonalProperty);
        this.otherDebtsAndClaims = this.surveyModal.receipts.soldPersonalProperties.filter(x => x.isNewAdded == true);
        const oldAddeddSoldPersonalProperty = this.surveyModal.receipts.soldPersonalProperties.filter(x => x.isNewAdded == null || x.isNewAdded == false);

        const value = oldAddeddSoldPersonalProperty.map(Vehicle => this.createPreviouslyFilledFormGroup(Vehicle));

        this.accoutingAssetForm.setControl('soldPersonalProperties', this.$fb.array(value));
    }

    private createPreviouslyFilledFormGroup(income: SoldPersonalProperty): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            property: [income.property, [Validators.required]],
            soldDate: [income.soldDate, [Validators.required]],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            propertyDocs: [income.propertyDocs]
        });
    }

    addNewProperty(question: string) {
        if (question == "personalProperty") {
            const soldPersonalProperty = new SoldPersonalProperty();
            soldPersonalProperty.isNewAdded = true;
            this.otherDebtsAndClaims.push(soldPersonalProperty);
        }
        else if (question == "notSoldPersonalProperties") {
            const soldPersonalProperty = new NotSoldPersonalProperty();
            soldPersonalProperty.isNewAdded = true;
            this.otherNoPersonalProprertySold.push(soldPersonalProperty);
        }
        else if (question == "soldRealProperties") {
            const soldPersonalProperty = new NotSoldPersonalProperty();
            soldPersonalProperty.isNewAdded = true;
            this.otherRealPropertySold.push(soldPersonalProperty);
        }
        else if (question == "notSoldRealProperties") {
            const soldPersonalProperty = new NotSoldPersonalProperty();
            soldPersonalProperty.isNewAdded = true;
            this.otherNoRealPropertySold.push(soldPersonalProperty);
        }
    }

    removeNewlychildernDetails(formDetails: any, index: number) {
        if (formDetails == "soldPersonalProperties") {
            this.otherDebtsAndClaims.splice(index, 1);
        }
        else if (formDetails == "otherNoPersonalProprertySold") {
            this.otherNoPersonalProprertySold.splice(index, 1);
        }
        else if (formDetails == "soldRealProperties") {
            this.otherRealPropertySold.splice(index, 1);
        }
        else if (formDetails == "notSoldRealProperties") {
            this.otherNoRealPropertySold.splice(index, 1);
        }
        else if (formDetails == "notSoldPersonalProperties") {
            this.otherNoPersonalProprertySold.splice(index, 1);
        }
        this.checkForTotalAmount();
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

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'accounting-receipts',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }

    validateNoRoundOff(e: any, index: number, formfield: string, formArrayName: string) {
        if (e.target.value === '') {
            console.log('');
        } else {
            let unFormattedValue = e.target.value.replace(/,/g, ''); // Remove existing commas
            // Check if the input contains a decimal point
            if (!unFormattedValue.includes('.')) {
                // If not, append '.00' to ensure two decimal places are always displayed
                unFormattedValue += '.00';
            }
            // Convert the value to a number and round it to two decimal places
            const numberValue = parseFloat(unFormattedValue);
            // Format the number with commas
            const formattedValue = numberValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            // Assign the formatted value to the input field
            e.target.value = formattedValue;
            this.checkForTotalAmount();
        }
    }

    async saveAccoutningSurveyByFetch() {

        const isValid = await this.checkForNewFields();
        this.accoutingAssetForm.updateValueAndValidity();
        if (!isValid) {
            this.isSubmitted = true;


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

            return;
        }
        if (this.accoutingAssetForm.valid) {
            //this.removingCommasFromAmount();
            this.isSubmitted = true;
            this.isFormValid = true;
            this.surveyModal.receipts = this.accoutingAssetForm.value;
            const model = this.surveyModal;


            model.receipts.soldPersonalProperties = model.receipts.soldPersonalProperties.filter((item) => !this.otherDebtsAndClaims.includes(item));
            model.receipts.notSoldPersonalProperties = model.receipts.notSoldPersonalProperties.filter((item) => !this.otherNoPersonalProprertySold.includes(item));
            model.receipts.soldRealProperties = model.receipts.soldRealProperties.filter((item) => !this.otherRealPropertySold.includes(item));
            model.receipts.notSoldRealProperties = model.receipts.notSoldRealProperties.filter((item) => !this.otherNoRealPropertySold.includes(item));


            model.receipts.soldPersonalProperties.push(...this.otherDebtsAndClaims);
            model.receipts.notSoldPersonalProperties.push(...this.otherNoPersonalProprertySold);
            model.receipts.soldRealProperties.push(...this.otherRealPropertySold);
            model.receipts.notSoldRealProperties.push(...this.otherNoRealPropertySold);
            this.updateArrayKeyWithFormattedDate(model.receipts.soldPersonalProperties, ['soldDate']);
            this.updateArrayKeyWithFormattedDate(model.receipts.notSoldPersonalProperties, ['soldDate']);
            this.updateArrayKeyWithFormattedDate(model.receipts.soldRealProperties, ['soldDate']);
            this.updateArrayKeyWithFormattedDate(model.receipts.notSoldRealProperties, ['soldDate']);
            this.updateArrayKeyWithFormattedDate(model.receipts.receiptData, ['receiptDate']);
            this.updateArrayKeyWithFormattedDate(model.receipts.incomeList, ['incomeDate']);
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

            this.isDataSaved = rsponseBody.data.updateAccountSurvey;
            if (this.isDataSaved) {
                const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                    selectedRoute: 'accounting-receipts',
                    isNavigateToNext: true
                } });
                window.dispatchEvent(customEvent);
                this.toast = {
                    message: 'Data Saved Successfully!',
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
                this.emitStepChange.emit(this.activeStep + 1);
            }

        }
        else {

            this.isSubmitted = true;
            this.accoutingAssetForm.updateValueAndValidity();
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

    updateArrayKeyWithFormattedDate(arr: any[], keys: string[]): void {
        if (!Array.isArray(arr) || !Array.isArray(keys) || keys.length === 0) {
            return;
        }
        arr.forEach(obj => {
            if (obj) {
                keys.forEach((key: string) => {
                    if (Object.prototype.hasOwnProperty.call(obj, key)) {
                        obj[key] = this._dateUtils.formatDateForStorage(obj[key]);
                    }
                });
            }
        });
    }

    populateNotPersonalPropertyFilled() {
        this.accoutingAssetForm.controls["isNotSoldPersonalProperty"].patchValue(this.surveyModal.receipts.isNotSoldPersonalProperty);
        this.otherDebtsAndClaims = this.surveyModal.receipts.notSoldPersonalProperties.filter(x => x.isNewAdded == true);
        const oldAddeddSoldPersonalProperty = this.surveyModal.receipts.notSoldPersonalProperties.filter(x => x.isNewAdded == null || x.isNewAdded == false);

        const value = oldAddeddSoldPersonalProperty.map(Vehicle => this.createNoPreviouslyFilledFormGroup(Vehicle));

        this.accoutingAssetForm.setControl('notSoldPersonalProperties', this.$fb.array(value));
    }


    private createNoPreviouslyFilledFormGroup(income: NotSoldPersonalProperty): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            property: [income.property, [Validators.required]],
            soldDate: [income.soldDate],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            propertyDocs: [income.propertyDocs]
        });
    }


    populateNoPersonalPropertySoldFilled() {
        this.accoutingAssetForm.controls["isNotSoldPersonalProperty"].patchValue(this.surveyModal.receipts.isNotSoldPersonalProperty);
        this.otherNoPersonalProprertySold = this.surveyModal.receipts.notSoldPersonalProperties.filter(x => x.isNewAdded == true);
        const oldAddeddSoldPersonalProperty = this.surveyModal.receipts.notSoldPersonalProperties.filter(x => x.isNewAdded == null || x.isNewAdded == false);

        const value = oldAddeddSoldPersonalProperty.map(Vehicle => this.createNoPersonalPropertySoldFormGroup(Vehicle));

        this.accoutingAssetForm.setControl('notSoldPersonalProperties', this.$fb.array(value));
    }

    private createNoPersonalPropertySoldFormGroup(income: NotSoldPersonalProperty): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            property: [income.property, [Validators.required]],
            soldDate: [income.soldDate],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            propertyDocs: [income.propertyDocs]
        });
    }

    checkForTotalAmount() {
        this.totalAmount = 0;
        this.receiptData = this.accoutingAssetForm.value;
        this.receiptData.incomeList.forEach(x => {
            if (x.incomeAmount == undefined) x.incomeAmount = "0";
            x.incomeAmount = x.incomeAmount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.incomeAmount);
        });

        this.receiptData.notSoldPersonalProperties.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.receiptData.soldPersonalProperties.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.receiptData.receiptData.forEach(x => {
            if (x.receiptAmount == undefined) x.receiptAmount = "0";
            x.receiptAmount = x.receiptAmount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.receiptAmount);
        });

        this.receiptData.notSoldRealProperties.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.receiptData.soldRealProperties.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });


        this.otherDebtsAndClaims.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });


        this.otherNoPersonalProprertySold.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.otherRealPropertySold.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.otherNoRealPropertySold.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });


        this.totalAmountToString = this.validateNoRoundOffTotalAmount(this.totalAmount.toString());

    }


    validateNoRoundOffTotalAmount(e: string): string {
        if (e === '') {
            return "";

        } else {
            let unFormattedValue = e.replace(/,/g, ''); // Remove existing commas
            // Check if the input contains a decimal point
            if (!unFormattedValue.includes('.')) {
                // If not, append '.00' to ensure two decimal places are always displayed
                unFormattedValue += '.00';
            }
            // Convert the value to a number and round it to two decimal places
            const numberValue = parseFloat(unFormattedValue);
            // Format the number with commas
            const formattedValue = numberValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            // Assign the formatted value to the input field
            return formattedValue;
        }
    }

    async checkForNewFields(): Promise<boolean> {
        let isValid = true;
        this.otherDebtsAndClaims.forEach(x => {
            if (x.amount == null) {
                isValid = false;
            }
            else if (x.property == null) {
                isValid = false;
            }
            else if (x.soldDate == null) {
                isValid = false;
            }
        });
        this.otherNoPersonalProprertySold.forEach(x => {
            if (x.amount == null) {
                isValid = false;
            }
            else if (x.property == null) {
                isValid = false;
            }
        });

        this.otherRealPropertySold.forEach(x => {
            if (x.amount == null) {
                isValid = false;
            }
            else if (x.property == null) {
                isValid = false;
            }
            else if (x.soldDate == null) {
                isValid = false;
            }
        });

        this.otherNoRealPropertySold.forEach(x => {
            if (x.amount == null) {
                isValid = false;
            }
            else if (x.property == null) {
                isValid = false;
            }
        });
        return isValid;
    }

    remove(formDetails: any, key: any) {

        const vehicalDetailsArray = this.accoutingAssetForm.get(`${key}`) as FormArray;
        // If 'No' is selected, clear the vehicalDetails FormArray
        while (vehicalDetailsArray.length > 0) {
            vehicalDetailsArray.removeAt(0);
            vehicalDetailsArray.clearValidators;
            this.removeNewlychildernDetails(key, 0);
            this.checkForTotalAmount();
        }
    }

    addRealPropertySoldDetails() {
        const attorneyFeessArray = this.accoutingAssetForm.get('soldRealProperties') as FormArray;
        attorneyFeessArray.push(this.createRealPropertySoldFormGroup(new SoldRealProperty()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("property")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
            control.get("soldDate")?.addValidators(Validators.required);
        });
    }

    createRealPropertySoldFormGroup(income: SoldRealProperty): FormGroup {
        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        income.propertyDocs = [];
        return this.$fb.group({
            description: [income.description],
            property: ["", [Validators.required]],
            propertyDocs: [income.propertyDocs],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            soldDate: [income.soldDate, [Validators.required]],
        });
    }

    addNoRealPropertySoldDetails() {
        const attorneyFeessArray = this.accoutingAssetForm.get('notSoldRealProperties') as FormArray;
        attorneyFeessArray.push(this.createNoRealPropertySoldFormGroup(new NotSoldRealProperty()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("property")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    createNoRealPropertySoldFormGroup(income: NotSoldRealProperty): FormGroup {
        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        income.propertyDocs = [];
        return this.$fb.group({
            description: [income.description],
            property: ["", [Validators.required]],
            propertyDocs: [income.propertyDocs],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            soldDate: [income.soldDate],
        });
    }

    populateNoRealPropertySoldFilled() {
        this.accoutingAssetForm.controls["isNotSoldRealProperty"].patchValue(this.surveyModal.receipts.isNotSoldRealProperty);
        this.otherNoRealPropertySold = this.surveyModal.receipts.notSoldRealProperties.filter(x => x.isNewAdded == true);
        const oldAddeddSoldPersonalProperty = this.surveyModal.receipts.notSoldRealProperties.filter(x => x.isNewAdded == null || x.isNewAdded == false);

        const value = oldAddeddSoldPersonalProperty.map(Vehicle => this.createNoRealPropertyFormGroup(Vehicle));

        this.accoutingAssetForm.setControl('notSoldRealProperties', this.$fb.array(value));
    }

    private createNoRealPropertyFormGroup(income: NotSoldRealProperty): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            property: [income.property, [Validators.required]],
            soldDate: [income.soldDate],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            propertyDocs: [income.propertyDocs]
        });
    }

    addIncomeListSoldDetails() {
        const attorneyFeessArray = this.accoutingAssetForm.get('incomeList') as FormArray;
        attorneyFeessArray.push(this.createIncomeLiveFormGroup(new IncomeData()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("incomeSource")?.addValidators(Validators.required);
            control.get("soldDate")?.addValidators(Validators.required);
            control.get("incomeAmount")?.addValidators(Validators.required);
        });
    }

    createIncomeLiveFormGroup(income: IncomeData): FormGroup {
        income.incomeAmount = income.incomeAmount?.replace(/[^\d.-]/g, '');
        income.docs = [];
        return this.$fb.group({
            incomeSource: [income.incomeSource, [Validators.required]],
            docs: [income.docs],
            incomeAmount: [this.currencyPipe.transform(income.incomeAmount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            incomeDate: [income.incomeDate, [Validators.required]],
        });
    }

    populateIncomeFilled() {
        this.accoutingAssetForm.controls["isIncome"].patchValue(this.surveyModal.receipts.isIncome);
        const value = this.surveyModal.receipts.incomeList.map(Vehicle => this.createIncomeFormGroup(Vehicle));
        this.accoutingAssetForm.setControl('incomeList', this.$fb.array(value));
    }

    private createIncomeFormGroup(income: IncomeData): FormGroup {

        income.incomeAmount = income.incomeAmount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            incomeSource: [income.incomeSource, [Validators.required]],
            docs: [income.docs],
            incomeAmount: [this.currencyPipe.transform(income.incomeAmount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            incomeDate: [income.incomeDate, [Validators.required]],
        });
    }

    addReceiptDetails() {
        const attorneyFeessArray = this.accoutingAssetForm.get('receiptData') as FormArray;
        attorneyFeessArray.push(this.createIReceiptGroup(new OtherReceiptData()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("receiptName")?.addValidators(Validators.required);
            control.get("receiptDate")?.addValidators(Validators.required);
            control.get("receiptAmount")?.addValidators(Validators.required);
        })
    }

    createIReceiptGroup(income: OtherReceiptData): FormGroup {
        income.receiptAmount = income.receiptAmount?.replace(/[^\d.-]/g, '');
        income.docs = [];
        income.docs = [];
        return this.$fb.group({
            receiptName: [income.receiptName, [Validators.required]],
            docs: [income.docs],
            receiptAmount: [this.currencyPipe.transform(income.receiptAmount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            receiptDate: [income.receiptDate, [Validators.required]],
        });
    }

    populateReceiptFilled() {
        this.accoutingAssetForm.controls["isOtherReceipt"].patchValue(this.surveyModal.receipts.isOtherReceipt);
        const value = this.surveyModal.receipts.receiptData.map(Vehicle => this.createOtherReceiptFormGroup(Vehicle));
        this.accoutingAssetForm.setControl('receiptData', this.$fb.array(value));
    }

    private createOtherReceiptFormGroup(income: OtherReceiptData): FormGroup {

        income.receiptAmount = income.receiptAmount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            receiptName: [income.receiptName, [Validators.required]],
            docs: [income.docs],
            receiptAmount: [this.currencyPipe.transform(income.receiptAmount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            receiptDate: [income.receiptDate, [Validators.required]],
        });
    }

    getPersonalPropertysDetail(index: number) {
        if (this.soldPersonalPropertyForm.controls[index].get('propertyDocs') != null)
            return this.soldPersonalPropertyForm.controls[index].get('propertyDocs')?.value;
        else
            return this.soldPersonalPropertyForm;
    }

    getPersonalPropertysDetailForAddMore(index: number) {
        if (this.otherDebtsAndClaims != null && this.otherDebtsAndClaims.length > 0)
            return this.otherDebtsAndClaims[index].propertyDocs;
        else
            return [];
    }

    addItemPersonalPropertyncome(newItem: IAttachment[], index: number) {
        if (this.soldPersonalPropertyForm.controls[index].get('propertyDocs') != null) {
            this.fileListToBeReturnedForPersonalProperty = newItem;
            this.soldPersonalPropertyForm.controls[index].get('propertyDocs')?.patchValue([]);
            this.soldPersonalPropertyForm.controls[index].get('propertyDocs')?.patchValue(newItem);
            this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();
        }

    }

    addItemPersonalPropertyncomeAddMore(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        this.otherDebtsAndClaims[index].propertyDocs = [];
        this.otherDebtsAndClaims[index].propertyDocs = (newItem);
        this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();

    }

    getDocumentName(getDocumentName: string, index: string) {
        return this.nameForPersonalProperty
    }

    getDocumentNameForPersoanlPropertyNotSold(getDocumentName: string, index: string) {
        return this.nameForPersonalPropertyNotSold
    }

    deleteFile(i: number, fileName: string, documentType: number, list: IAttachment[], i2: number) {
        if (confirm("Are you sure to delete the file " + fileName)) {
            if (documentType == 1) {
                list.splice(i2, 1);
            }
            else if (documentType == 2) {
                list.splice(i2, 1);
            }
            this.surveyModal.receipts.soldPersonalProperties[i].propertyDocs = [];
            this.surveyModal.receipts.soldPersonalProperties[i].propertyDocs = (list);
            this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();
        }

    }



    ///--------------------Personal Property Not Sold--------------------------------------------------///
    addItemPersonalPropertyNotSoldncome(newItem: IAttachment[], index: number) {
        if (this.noSoldPersonalPropertyForm.controls[index].get('propertyDocs') != null) {
            this.fileListToBeReturnedForPersonalProperty = newItem;
            this.noSoldPersonalPropertyForm.controls[index].get('propertyDocs')?.patchValue([]);
            this.noSoldPersonalPropertyForm.controls[index].get('propertyDocs')?.patchValue(newItem);
            this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();
        }
    }

    addItemPersonalPropertyNotSoldncomeAddMore(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        this.otherNoPersonalProprertySold[index].propertyDocs = [];
        this.otherNoPersonalProprertySold[index].propertyDocs = (newItem);
        this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();

    }

    getPersonalPropertysDetailNotSold(index: number) {
        if (this.noSoldPersonalPropertyForm.controls[index].get('propertyDocs') != null)
            return this.noSoldPersonalPropertyForm.controls[index].get('propertyDocs')?.value;
        else
            return this.noSoldPersonalPropertyForm;
    }

    getPersonalPropertysDetailNotSoldAddMore(index: number) {
        if (this.otherNoPersonalProprertySold != null && this.otherNoPersonalProprertySold.length > 0)
            return this.otherNoPersonalProprertySold[index].propertyDocs;
        else
            return [];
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


    ///--------------------Real Property Sold--------------------------------------------------///



    getDocumentNameForRealProperty(getDocumentName: string, index: string) {
        return this.nameForRealProperty;
    }

    addItemRealPropertySold(newItem: IAttachment[], index: number) {
        if (this.soldRealPropertyForm.controls[index].get('propertyDocs') != null) {
            this.fileListToBeReturnedForPersonalProperty = newItem;
            this.soldRealPropertyForm.controls[index].get('propertyDocs')?.patchValue([]);
            this.soldRealPropertyForm.controls[index].get('propertyDocs')?.patchValue(newItem);
            this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();
        }

    }

    addItemRealPropertySoldAddMore(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForRealPropertyAddMore = newItem;
        this.otherRealPropertySold[index].propertyDocs = [];
        this.otherRealPropertySold[index].propertyDocs = (newItem);
        this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();

    }

    getRealPropertysDetail(index: number) {
        if (this.soldRealPropertyForm.controls[index].get('propertyDocs') != null)
            return this.soldRealPropertyForm.controls[index].get('propertyDocs')?.value;
        else
            return this.soldRealPropertyForm;
    }

    getRealPropertysDetailAddMore(index: number) {
        if (this.otherRealPropertySold != null && this.otherRealPropertySold.length > 0)
            return this.otherRealPropertySold[index].propertyDocs;
        else
            return [];
    }


    ///--------------------Real Property not Sold--------------------------------------------------///


    getDocumentNameForRealPropertySold(getDocumentName: string, index: string) {
        return this.nameForRealPropertyNotSold;
    }

    addItemRealPropertyNotSold(newItem: IAttachment[], index: number) {
        if (this.noSoldRealPropertyForm.controls[index].get('propertyDocs') != null) {
            this.fileListToBeReturnedForPersonalProperty = newItem;
            this.noSoldRealPropertyForm.controls[index].get('propertyDocs')?.patchValue([]);
            this.noSoldRealPropertyForm.controls[index].get('propertyDocs')?.patchValue(newItem);
            this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();
        }

    }

    getRealPropertysDetailNotSold(index: number) {
        if (this.noSoldRealPropertyForm.controls[index].get('propertyDocs') != null)
            return this.noSoldRealPropertyForm.controls[index].get('propertyDocs')?.value;
        else
            return this.noSoldRealPropertyForm;
    }


    addItemRealPropertyNotSoldAddMore(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalPropertyNotSoldAddMore = newItem;
        this.otherNoRealPropertySold[index].propertyDocs = [];
        this.otherNoRealPropertySold[index].propertyDocs = (newItem);
        this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();

    }

    getRealPropertysDetailNotSoldAddMore(index: number) {
        if (this.otherNoRealPropertySold != null && this.otherNoRealPropertySold.length > 0)
            return this.otherNoRealPropertySold[index].propertyDocs;
        else
            return [];
    }


    ///--------------------Income--------------------------------------------------///

    getDocumentNameForIncome(getDocumentName: string, index: string) {
        return this.nameForIncome;
    }

    addItemIncome(newItem: IAttachment[], index: number) {

        if (this.incomeForm.controls[index].get('docs') != null) {
            this.fileListToBeReturnedForPersonalProperty = newItem;
            this.incomeForm.controls[index].get('docs')?.patchValue([]);
            this.incomeForm.controls[index].get('docs')?.patchValue(newItem);
            this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();
        }

    }

    getIncome(index: number) {
        if (this.incomeForm.controls[index].get('docs') != null)
            return this.incomeForm.controls[index].get('docs')?.value;
        else
            return this.incomeForm;
    }


    ///--------------------Other Receipts--------------------------------------------------///

    getDocumentNameForOtherReceipt(getDocumentName: string, index: string) {
        return this.nameForOtherReceipt;
    }

    addItemOtherReceipt(newItem: IAttachment[], index: number) {
        if (this.receiptForm.controls[index].get('docs') != null) {
            this.fileListToBeReturnedForPersonalProperty = newItem;
            this.receiptForm.controls[index].get('docs')?.patchValue([]);
            this.receiptForm.controls[index].get('docs')?.patchValue(newItem);
            this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();
        }

    }

    getOtherRecept(index: number) {
        if (this.receiptForm.controls[index].get('docs') != null)
            return this.receiptForm.controls[index].get('docs')?.value;
        else
            return this.receiptForm;
    }




    isAssetPresent(group: string): boolean {
        // Get selected property names from Question 1 ("soldPersonalProperties")
        const soldProperties = this.soldPersonalPropertyForm.value.map((item: any) => item.property);

        // Check if any option in the group is not present in soldProperties
        return !soldProperties.includes(group);
    }




    isRealEstatePresent(group: string): boolean {
        // Get selected property names from Question 1 ("soldPersonalProperties")
        const soldProperties = this.soldRealPropertyForm.value.map((item: any) => item.property);

        // Check if any option in the group is not present in soldProperties
        return !soldProperties.includes(group);
    }

    isRealEstateSecondQuestionPresent(group: string): boolean {
        // Get selected property names from Question 1 ("soldPersonalProperties")
        const soldProperties = this.noSoldRealPropertyForm.value.map((item: any) => item.property);

        // Check if any option in the group is not present in soldProperties
        return !soldProperties.includes(group);
    }


    checkingForPersonalPropertySold(option: any, groupName: string): boolean {
        const soldPersonalProperties = this.matterModal.accountingSurvey.disbursements.personalPropertyDistributes;
        if (!soldPersonalProperties) return true; // If no sold properties, allow selection

        // Find if the property is sold in the given group
        return !soldPersonalProperties.some(
            (item: any) => (item.properties.indexOf(option.value) !== -1)
        );
    }

    checkingForRealPropertySold(option: any): boolean {
        const soldPersonalProperties = this.matterModal.accountingSurvey.disbursements.realPropertyTransferreds;
        if (!soldPersonalProperties) return true; // If no sold properties, allow selection

        // Find if the property is sold in the given group
        return !soldPersonalProperties.some(
            (item: any) => (item.properties.indexOf(option) !== -1)
        );
    }

    


    async saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile() {


        const isValid = await this.checkForNewFields();
        if (!isValid) {
            this.isSubmitted = false;
            return;
        }
        if (this.accoutingAssetForm.valid) {
            //this.removingCommasFromAmount();
            this.isSubmitted = true;
            this.isFormValid = true;
            this.surveyModal.receipts = this.accoutingAssetForm.value;
            const model = this.surveyModal;
            model.documents = [];
            model.receipts.soldPersonalProperties.push(...this.otherDebtsAndClaims);
            model.receipts.notSoldPersonalProperties.push(...this.otherNoPersonalProprertySold);
            model.receipts.soldRealProperties.push(...this.otherRealPropertySold);
            model.receipts.notSoldRealProperties.push(...this.otherNoRealPropertySold);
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

            this.isDataSaved = rsponseBody.data.updateAccountSurvey;
            if (this.isDataSaved) {

                this.toast = {
                    message: 'File Uploaded Successfully!',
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
            }

        }
        else {

            this.isSubmitted = false;
            this.accoutingAssetForm.updateValueAndValidity();
            this.toast = {
                message: 'Please fill out all required fields before submitting. Thank you!',
                title: 'Error',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

            //this.toastr.error(
            //    this.toast.message,
            //    this.toast.title,
            //    this.toast.ic,
            //);
        }
    }



}
