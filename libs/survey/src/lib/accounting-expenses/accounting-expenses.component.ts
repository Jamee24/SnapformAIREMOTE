import { CommonModule, CurrencyPipe } from '@angular/common';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AccountingSurvey, AttorneyFees, CostsAndExpenses, DebtsAndClaims, Disbursement, DistributionToBeneficiary, FiduciaryFees, IAttachment, IDownloadModel, IMatterModel, IS3BucketModel, ISurveySpouseChildernModel, OhioFederalEstateTax, OtherDisbursement, PersonalPropertyDistributed, RealPropertyTransferred, ReimbursementForCost } from '../model/api.interface';
import { SAVE_ACCOUTNING_SURVERY } from '../graphQL/mutation';
import { LoaderService } from '../service/loader.service';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { UploadService } from '../service/upload.service';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';
import { MatDialog } from '@angular/material/dialog';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { AttachmentType } from '../model/AttachmentType';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';

export class values {
    constructor() {
        this.value = "";
        this.viewValue = "";
    }
    value: string;
    viewValue: string;
}

export class MultiSelectGroup {
    constructor() {
        this.options = [];
        this.name = "";
        this.disabled = false;
    }
    disabled: boolean;
    name: string;
    options: values[];
}

@Component({
    selector: 'app-accounting-expenses',
    standalone: true,
    templateUrl: './accounting-expenses.component.html',
    styleUrls: ['./accounting-expenses.component.scss'],
    imports: [CommonModule, ReactiveFormsModule, FormsModule, MatDatepickerModule, MatNativeDateModule, MatFormFieldModule, MatSelectModule, FormsModule, ReactiveFormsModule, MatInputModule, FileUploadComponent]
})

export class AccountingExpensesComponent implements OnInit {
    disbursements: Disbursement;
    totalAmountToString: string;
    totalAmount: number;
    isFormValid: boolean;
    isSubmitted: boolean;
    disbursementForm!: FormGroup;
    @Input() activeStep = 0;
    @Input() surveyTypeId = '';
    @Input() s3BucketModel = {} as IS3BucketModel;
    @Input() surveyModal = {} as AccountingSurvey;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() matterModal = {} as IMatterModel;
    @Input() isFromUI = false;
    @Input() isFromLawFirm = false;
    @Input() isReadOnlyMode = false;
    
    isDataSaved: boolean;
    apiUrl: string;
    tenantId: string;
    toast: any;
    beneficiaries: string[];
    realEstateList: string[];
    pokemonGroups: MultiSelectGroup[];
    pokemonGroup: MultiSelectGroup;
    format: string;

    fileListToBeReturnedForPersonalProperty: IAttachment[];
    additionalIncomeTypeForPersonalProperty: string;
    nameForPersonalProperty: string;
    nameForDebtAndClaims: string;

    debtsAndClaimsPersonalProperty: string;

    ohioAndFederalProperty: string;
    nameForOhioAndFederal: string;

    assetDistributedProperty: string;
    nameForOassetDistributedProperty: string;

    realPropertyTranferedProperty: string;
    nameForrealPropertyTranferedProperty: string;

    nameForotherDistributionsToBeneficaries: string;
    otherDistributionsToBeneficariesProperty: string;

    nameForotherDistributionsLastQuestionToBeneficaries: string;
    otherDistributionsProperty: string;

    constructor(private $fb: FormBuilder, private currencyPipe: CurrencyPipe, private loader: LoaderService, private toastr: ToastrService, private _uploadService: UploadService, private dialog: MatDialog, private _dateUtils: DateUtilsService) {
        this.pokemonGroup = new MultiSelectGroup();
        this.pokemonGroups = [];
        this.disbursements = new Disbursement();
        this.totalAmountToString = "0";
        this.totalAmount = 0;
        this.isSubmitted = false;
        this.isDataSaved = false;
        this.isFormValid = false;
        this.apiUrl = "";
        this.tenantId = "";
        this.beneficiaries = [];
        this.realEstateList = [];
        this.fileListToBeReturnedForPersonalProperty = [];
        this.format = "image/png, image/gif, image/jpeg, .pdf, .docx,.doc,image/png, image/gif, image/jpeg, .pdf, .docx,.doc,application/pdf";


        this.additionalIncomeTypeForPersonalProperty = AttachmentType.AdministrationCost;
        const matterName = localStorage.getItem('matterName');
        this.nameForPersonalProperty = matterName + "_AdministrationCostExpenses";


        this.debtsAndClaimsPersonalProperty = AttachmentType.DebtsAndClaims;
        this.nameForDebtAndClaims = matterName + "_DebtsAndClaims";

        this.ohioAndFederalProperty = AttachmentType.OhioAndFederal;
        this.nameForOhioAndFederal = matterName + "_OhioAndFederal";


        this.assetDistributedProperty = AttachmentType.AssetDistributed;
        this.nameForOassetDistributedProperty = matterName + "_AssetDistributed";


        this.realPropertyTranferedProperty = AttachmentType.RealTranfer;
        this.nameForrealPropertyTranferedProperty = matterName + "_RealPropertyTransfer";


        this.otherDistributionsToBeneficariesProperty = AttachmentType.OtherDistributionsToBeneficaries;
        this.nameForotherDistributionsToBeneficaries = matterName + "_OtherDistributionsToBeneficaries";

        this.otherDistributionsProperty = AttachmentType.OtherDistributions;
        this.nameForotherDistributionsLastQuestionToBeneficaries = matterName + "_OtherDisbursement";

    }
    ngOnInit(): void {
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;

        if (this.matterModal.openingSurvey.decedentHeir && Array.isArray(this.matterModal.openingSurvey.decedentHeir.childrens)) {
            this.matterModal.openingSurvey.decedentHeir.childrens = this.matterModal.openingSurvey.decedentHeir.childrens.filter(
                child => !!child.childrenName && child.childrenName.trim() !== ''
            );
        }

        if (this.matterModal.openingSurvey.decedentHeir && Array.isArray(this.matterModal.openingSurvey.decedentHeir.spouseDetails)) {
            this.matterModal.openingSurvey.decedentHeir.spouseDetails = this.matterModal.openingSurvey.decedentHeir.spouseDetails.filter(
                child => !!child.spouseName && child.spouseName.trim() !== ''
            );
        }


        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.disbursementForm = this.$fb.group({
            //pokemonControl: [''],
            isAttorneyFees: [null],
            attorneyFees: this.$fb.array([]),
            isFiduciaryFees: [null],
            fiduciaryFees: this.$fb.array([]),
            costsAndExpenses: this.$fb.array([]),
            isAdministrationCostAndExpenses: [null],
            isDeptsAndClaimsAgainstEstate: [null],
            debtsAndClaims: this.$fb.array([]),
            isOhioAndFederalTax: [null],
            ohioFederalEstateTaxes: this.$fb.array([]),
            isOtherDisbursement: [null],
            otherDisbursements: this.$fb.array([]),
            isOtherDistributedToBeneficiaries: [null],
            otherDistributionToBeneficiaries: this.$fb.array([]),
            isRealPropertyTransferred: [null],
            realPropertyTransferreds: this.$fb.array([]),
            personalPropertyDistributes: this.$fb.array([]),
            isPersonalPropertyDisctributed: [null]

        });
        this.getMultiDropDownValues();
        this.getRealEstates();
        this.getBeneficiaries();
        this.populatePreviouslyFilled();
        this.populateFiduciaryPreviouslyFilled();
        this.populateAdministrationCostAndExpensesPreviouslyFilled();
        this.populateDebtAndClaimsPreviouslyFilled();
        this.populatePersonalPropertyFilled();
        this.populateOhioAndFederalFilled();
        this.populateRealPropertyFilled();
        this.populateOtherDistributionsFilled();
        this.populateOtherDistributionsOnlyFilled();
        this.settingMultiSelectValues();
        this.checkForTotalAmount();
    }


    get previouslyFilledForm() {
        return this.disbursementForm.get('attorneyFees') as FormArray;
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

    validateNoRoundOff(e: any, index: number, formfield: string, formArrayName: string) {
        this.checkForTotalAmount();
        if (e.target.value === '') {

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
        }
    }

    populatePreviouslyFilled() {
        this.disbursementForm.controls["isAttorneyFees"].patchValue(this.surveyModal.disbursements.isAttorneyFees);
        const value = this.surveyModal.disbursements.attorneyFees.map(Vehicle => this.createPreviouslyFilledFormGroup(Vehicle));

        this.disbursementForm.setControl('attorneyFees', this.$fb.array(value));
    }

    addDisbursemaneFilledDetails() {
        const attorneyFeessArray = this.disbursementForm.get('attorneyFees') as FormArray;
        attorneyFeessArray.push(this.createPreviouslyFilledFormGroup(new AttorneyFees()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("name")?.addValidators(Validators.required);

            control.get("amount")?.addValidators(Validators.required);
        });
    }


    get previouslyAttorneyFeesForm() {
        return this.disbursementForm.get('attorneyFees') as FormArray;
    }


    removechildernDetails(formDetails: any, key: any, index: number) {
        const vehicalDetailsArray = this.disbursementForm.get(`${formDetails}`) as FormArray;
        vehicalDetailsArray.removeAt(index);
    }


    async saveAccoutningSurveyByFetch() {

        this.disbursementForm.updateValueAndValidity();
        if (this.disbursementForm.valid) {
            //this.removingCommasFromAmount();
            this.isSubmitted = true;
            this.isFormValid = true;
            this.surveyModal.disbursements = this.disbursementForm.value;
            
            // Sync reimbursementForCosts with current costsAndExpenses before saving
            this.syncReimbursementForCostsWithCostsAndExpenses();
            const model = this.surveyModal;
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.attorneyFees, ['fromDate', 'toDate']);
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.fiduciaryFees, ['fromDate', 'toDate']);
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.costsAndExpenses, ['date']);
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.debtsAndClaims, ['date']);
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.ohioFederalEstateTaxes, ['date']);
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.personalPropertyDistributes, ['date']);
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.realPropertyTransferreds, ['date']);
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.otherDistributionToBeneficiaries, ['date']);
            this.updateArrayKeyWithFormattedDate(this.surveyModal.disbursements.otherDisbursements, ['date']);
            
            // Format all amount fields to 2 decimal places before sending to API
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.attorneyFees);
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.fiduciaryFees);
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.costsAndExpenses);
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.debtsAndClaims);
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.ohioFederalEstateTaxes);
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.personalPropertyDistributes);
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.realPropertyTransferreds);
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.otherDistributionToBeneficiaries);
            this.formatAmountFieldsToTwoDecimals(this.surveyModal.disbursements.otherDisbursements);
            
            // Check if isAdministrationCostAndExpenses is false and clear reimbursementForCosts
            // This ensures that when admin costs are disabled, no reimbursement items remain selected
            if (this.surveyModal.disbursements.isAdministrationCostAndExpenses === false) {
                if (this.surveyModal.userInterview && this.surveyModal.userInterview.reimbursementForCosts) {
                    this.surveyModal.userInterview.reimbursementForCosts = [];
                }
            }
            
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

            this.isDataSaved = rsponseBody.data.updateAccountSurvey;
            if (this.isDataSaved) {
                const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                    selectedRoute: 'accounting-disbursement',
                    isNavigateToNext: true
                } });
                window.dispatchEvent(customEvent);
                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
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
                this.emitStepChange.emit(this.activeStep + 1);
            }

        }
        else {

            this.isSubmitted = true;
            this.disbursementForm.updateValueAndValidity();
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

    formatAmountFieldsToTwoDecimals(arr: any[]): void {
        if (!Array.isArray(arr)) {
            return;
        }
        arr.forEach(obj => {
            if (obj && obj.amount !== undefined && obj.amount !== null) {
                // Remove any currency formatting and convert to number
                let numericValue = obj.amount.toString().replace(/[^\d.-]/g, '');
                // Convert to number and format to 2 decimal places with thousand separators
                if (!isNaN(parseFloat(numericValue))) {
                    const numberValue = parseFloat(numericValue);
                    obj.amount = numberValue.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    });
                }
            }
        });
    }

    private createPreviouslyFilledFormGroup(income: AttorneyFees): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            name: [income.name, [Validators.required]],
            fromDate: [income.fromDate],
            toDate: [income.toDate],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
        });
    }



    get previouslyFiduciaryFeesForm() {
        return this.disbursementForm.get('fiduciaryFees') as FormArray;
    }

    populateFiduciaryPreviouslyFilled() {
        this.disbursementForm.controls["isFiduciaryFees"].patchValue(this.surveyModal.disbursements.isFiduciaryFees);
        const value = this.surveyModal.disbursements.fiduciaryFees.map(Vehicle => this.createPreviouslyFilledFormGroup(Vehicle));
        this.disbursementForm.setControl('fiduciaryFees', this.$fb.array(value));
    }

    private createPreviouslyFiduciaryFilledFormGroup(income: FiduciaryFees): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            name: [income.name, [Validators.required]],
            fromDate: [income.fromDate],
            toDate: [income.toDate],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
        });
    }


    addFiduciaryFilledDetails() {
        const fiduciaryFeesArray = this.disbursementForm.get('fiduciaryFees') as FormArray;
        if (fiduciaryFeesArray.length < 4) {
            fiduciaryFeesArray.push(this.createPreviouslyFiduciaryFilledFormGroup(new FiduciaryFees()));
            fiduciaryFeesArray.controls.forEach((control) => {
                control.get("name")?.addValidators(Validators.required);

                control.get("amount")?.addValidators(Validators.required);
            });
        }
    }


    populateAdministrationCostAndExpensesPreviouslyFilled() {
        const value = this.surveyModal.disbursements.costsAndExpenses.map(Vehicle => this.createAdministrationCostAndExpensesFilledFormGroup(Vehicle));
        this.disbursementForm.controls["isAdministrationCostAndExpenses"].patchValue(this.surveyModal.disbursements.isAdministrationCostAndExpenses);
        this.disbursementForm.setControl('costsAndExpenses', this.$fb.array(value));
        
        // Sync reimbursementForCosts with updated costsAndExpenses
        this.syncReimbursementForCostsWithCostsAndExpenses();
    }



    get previouslyCostsAndExpensesFeesForm() {
        return this.disbursementForm.get('costsAndExpenses') as FormArray;
    }
    get previouslyAdministrationFeesForm() {
        return this.disbursementForm.get('fiduciaryFees') as FormArray;
    }

    addAdministrationCostAndExpensesFilledDetails() {
        const attorneyFeessArray = this.disbursementForm.get('costsAndExpenses') as FormArray;
        attorneyFeessArray.push(this.createAdministrationCostAndExpensesFilledFormGroup(new CostsAndExpenses()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("name")?.addValidators(Validators.required);

            control.get("amount")?.addValidators(Validators.required);
        });
    }
    createAdministrationCostAndExpensesFilledFormGroup(income: CostsAndExpenses): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            date: [income.date],
            description: [income.description],
            docs: [income.docs],

        });
    }


    addDebtsAndClaimsFilledDetails() {
        const attorneyFeessArray = this.disbursementForm.get('debtsAndClaims') as FormArray;
        attorneyFeessArray.push(this.createDebtsAndClaimsFilledFormGroup(new DebtsAndClaims()));

        attorneyFeessArray.controls.forEach((control) => {

            control.get("amount")?.addValidators(Validators.required);
        });
    }

    private createDebtsAndClaimsFilledFormGroup(income: DebtsAndClaims): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            date: [income.date],
            docs: [income.docs],
            description: [income.description]
        });
    }


    get previouslyDebtsAndClaimsFeesForm() {
        return this.disbursementForm.get('debtsAndClaims') as FormArray;
    }


    get previouslyOhioFederalEstateTaxesFeesForm() {
        return this.disbursementForm.get('ohioFederalEstateTaxes') as FormArray;
    }


    addDOhioFilledDetails() {
        const attorneyFeessArray = this.disbursementForm.get('ohioFederalEstateTaxes') as FormArray;
        attorneyFeessArray.push(this.createOhioFilledFormGroup(new OhioFederalEstateTax()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("amount")?.addValidators(Validators.required);

        });
    }

    private createOhioFilledFormGroup(income: OhioFederalEstateTax): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            date: [income.date],
            description: [income.description],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            docs: [income.docs]
        });
    }


    get previouslyOtherDisbursementsForm() {
        return this.disbursementForm.get('otherDisbursements') as FormArray;
    }

    addOtherDisbursemanetFilledDetails() {
        const attorneyFeessArray = this.disbursementForm.get('otherDisbursements') as FormArray;
        attorneyFeessArray.push(this.createOtherDisbursemanetFormGroup(new OtherDisbursement()));

        attorneyFeessArray.controls.forEach((control) => {

            control.get("recipientName")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    private createOtherDisbursemanetFormGroup(income: OtherDisbursement): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        income.docs = [];
        return this.$fb.group({
            date: [income.date],
            recipientName: [income.recipientName, [Validators.required]],
            docs: [income.docs],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
        });
    }



    get OtherDisbursemanetToBeneficiariesFeesForm() {
        return this.disbursementForm.get('otherDistributionToBeneficiaries') as FormArray;
    }

    addOtherDisbursemanetToBeneficiariesFilledDetails() {
        const attorneyFeessArray = this.disbursementForm.get('otherDistributionToBeneficiaries') as FormArray;
        attorneyFeessArray.push(this.createOtherDisbursemanetToBeneficiariesFormGroup(new DistributionToBeneficiary()));

        attorneyFeessArray.controls.forEach((control) => {

            control.get("beneficiaries")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    private createOtherDisbursemanetToBeneficiariesFormGroup(income: DistributionToBeneficiary): FormGroup {

        if (this.beneficiaries.indexOf(income.beneficiaries[0]) === -1) {
            income.beneficiaries = [];
        }

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        income.beneficiaries = [];
        return this.$fb.group({
            date: [income.date],
            beneficiaries: [income.beneficiaries, [Validators.required]],
            docs: [income.docs],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
        });
    }

    get realPropertyTransferedFeesForm() {
        return this.disbursementForm.get('realPropertyTransferreds') as FormArray;
    }

    addRealPropertyTransferFilledDetails() {
        const attorneyFeessArray = this.disbursementForm.get('realPropertyTransferreds') as FormArray;
        attorneyFeessArray.push(this.createRealPropertyTransferFormGroup(new RealPropertyTransferred()));

        attorneyFeessArray.controls.forEach((control) => {

            control.get("beneficiaries")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    private createRealPropertyTransferFormGroup(income: RealPropertyTransferred): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        if (this.beneficiaries.indexOf(income.beneficiaries[0]) === -1) {
            income.beneficiaries = [];
        }
        income.beneficiaries = [];
        return this.$fb.group({
            date: [income.date],
            beneficiaries: [income.beneficiaries, [Validators.required]],
            docs: [income.docs],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            properties: [income.properties, [Validators.required]]
        });
    }



    populateDebtAndClaimsPreviouslyFilled() {

        this.disbursementForm.controls["isDeptsAndClaimsAgainstEstate"].patchValue(this.surveyModal.disbursements.isDeptsAndClaimsAgainstEstate);
        const value = this.surveyModal.disbursements.debtsAndClaims.map(Vehicle => this.createDebtAndClaimsPreviouslyFormGroup(Vehicle));
        this.disbursementForm.setControl('debtsAndClaims', this.$fb.array(value));
    }

    createDebtAndClaimsPreviouslyFormGroup(income: DebtsAndClaims): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            date: [income.date],
            docs: [income.docs],
            description: [income.description]

        });
    }


    populateOhioAndFederalFilled() {
        this.disbursementForm.controls["isOhioAndFederalTax"].patchValue(this.surveyModal.disbursements.isOhioAndFederalTax);
        const value = this.surveyModal.disbursements.ohioFederalEstateTaxes.map(Vehicle => this.createOhioAndFederalFormGroup(Vehicle));
        this.disbursementForm.setControl('ohioFederalEstateTaxes', this.$fb.array(value));

    }

    createOhioAndFederalFormGroup(income: OhioFederalEstateTax): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            date: [income.date],
            docs: [income.docs],
            description: [income.description]

        });
    }


    populateRealPropertyFilled() {
        this.disbursementForm.controls["isRealPropertyTransferred"].patchValue(this.surveyModal.disbursements.isRealPropertyTransferred);
        const value = this.surveyModal.disbursements.realPropertyTransferreds.map(Vehicle => this.createRealPropertyGroup(Vehicle));
        this.disbursementForm.setControl('realPropertyTransferreds', this.$fb.array(value));

    }

    createRealPropertyGroup(income: RealPropertyTransferred): FormGroup {


        if (this.realEstateList.indexOf(income.properties[0]) === -1) {
            income.properties = [];
        }


        if (this.beneficiaries.indexOf(income.beneficiaries[0]) === -1) {
            income.beneficiaries = [];
        }

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            date: [income.date],
            docs: [income.docs],
            properties: [income.properties, [Validators.required]],
            beneficiaries: [income.beneficiaries, [Validators.required]]
        });
    }

    populateOtherDistributionsFilled() {
        this.disbursementForm.controls["isOtherDistributedToBeneficiaries"].patchValue(this.surveyModal.disbursements.isOtherDistributedToBeneficiaries);
        const value = this.surveyModal.disbursements.otherDistributionToBeneficiaries.map(Vehicle => this.createtherDistributionsGroup(Vehicle));
        this.disbursementForm.setControl('otherDistributionToBeneficiaries', this.$fb.array(value));

    }

    createtherDistributionsGroup(income: DistributionToBeneficiary): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        if (this.beneficiaries.indexOf(income.beneficiaries[0]) === -1) {
            income.beneficiaries = [];
        }
        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            date: [income.date],
            docs: [income.docs],
            beneficiaries: [income.beneficiaries]
        });
    }

    populateOtherDistributionsOnlyFilled() {
        this.disbursementForm.controls["isOtherDisbursement"].patchValue(this.surveyModal.disbursements.isOtherDisbursement);

        const value = this.surveyModal.disbursements.otherDisbursements.map(Vehicle => this.createtherDistributionsOnlyGroup(Vehicle));
        this.disbursementForm.setControl('otherDisbursements', this.$fb.array(value));

    }

    /**
     * Synchronizes reimbursementForCosts with costsAndExpenses array.
     * Removes any items from reimbursementForCosts that no longer exist in costsAndExpenses.
     * This ensures data integrity when costsAndExpenses is updated from API.
     * Validates both amount and description/disbursementName fields for matching.
     */
    private syncReimbursementForCostsWithCostsAndExpenses(): void {
        const costs = this.surveyModal?.disbursements?.costsAndExpenses ?? [];
        const reimbursements = this.surveyModal?.userInterview?.reimbursementForCosts ?? [];
        if (!costs.length || !reimbursements.length) return;

        // Helper function to normalize amount values for consistent comparison
        const normalizeAmount = (amount: string | undefined | null): string => {
            if (!amount) return '';
            // Remove commas, convert to number, then back to fixed decimal string
            const numericValue = parseFloat(amount.replace(/,/g, ''));
            return isNaN(numericValue) ? '' : numericValue.toFixed(2); // "3000.00"
        };

        // Helper function to normalize description values for consistent comparison
        const normalizeDescription = (description: string | undefined | null): string => {
            if (!description) return '';
            return description.toString().trim().toLowerCase();
        };

        // Create a set of valid cost items with normalized amount and description
        const validCostItems = costs
            .filter(c => c.amount && c.description) // Only include items with both amount and description
            .map(c => ({
                normalizedAmount: normalizeAmount(c.amount),
                normalizedDescription: normalizeDescription(c.description)
            }))
            .filter(item => item.normalizedAmount && item.normalizedDescription);

        // Keep only reimbursement items that match both amount and description/disbursementName
        const synced = reimbursements.filter(r => {
            const reimbursementAmount = normalizeAmount(r.amount);
            const reimbursementDescription = normalizeDescription(r.disbursementName);
            
            // Check if there's a matching cost item with both amount and description
            return validCostItems.some(costItem => 
                costItem.normalizedAmount === reimbursementAmount &&
                costItem.normalizedDescription === reimbursementDescription
            );
        });

        // Update only if there’s a difference
        if (synced.length !== reimbursements.length) {
            this.surveyModal.userInterview.reimbursementForCosts = synced;
        }
    }



    populatePersonalPropertyFilled() {
        this.disbursementForm.controls["isPersonalPropertyDisctributed"].patchValue(this.surveyModal.disbursements.isPersonalPropertyDisctributed);

        const value = this.surveyModal.disbursements.personalPropertyDistributes.map(Vehicle => this.createPersonalDistributionsOnlyGroup(Vehicle));
        this.disbursementForm.setControl('personalPropertyDistributes', this.$fb.array(value));
    }

    createPersonalDistributionsOnlyGroup(income: PersonalPropertyDistributed): FormGroup {

        let isValuePresent = false;
        this.pokemonGroups.forEach((group: any, index: number) => {
            const value = group.options.filter((x1: any) => x1.value == income.properties);
            if (value.length > 0) {
                isValuePresent = true;
            }
            if (!isValuePresent && (index + 1) == this.pokemonGroups.length) {
                income.properties = [];
            }

        })

        if (this.beneficiaries.indexOf(income.beneficiaries[0]) === -1) {
            income.beneficiaries = [];
        }

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        //income.properties = [];
        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            date: [income.date],
            docs: [income.docs],
            beneficiaries: [income.beneficiaries, [Validators.required]],
            properties: [income.properties, [Validators.required]]
        });
    }

    createtherDistributionsOnlyGroup(income: OtherDisbursement): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            date: [income.date],
            docs: [income.docs],
            recipientName: [income.recipientName, [Validators.required]]

        });
    }



    addAssetDistributedToKindFilledDetails() {
        const attorneyFeessArray = this.disbursementForm.get('personalPropertyDistributes') as FormArray;
        attorneyFeessArray.push(this.createAssetDistributedToKindFormGroup(new PersonalPropertyDistributed()));

        attorneyFeessArray.controls.forEach((control) => {
            control.get("name")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }


    private createAssetDistributedToKindFormGroup(income: PersonalPropertyDistributed): FormGroup {

        income.amount = income.amount?.replace(/[^\d.-]/g, '');
        income.beneficiaries = [];
        income.properties = [];
        return this.$fb.group({
            beneficiaries: [income.beneficiaries, [Validators.required]],
            properties: [income.properties, [Validators.required]],
            date: [income.date],
            docs: [income.docs],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
        });
    }

    get personalPropertyDistributesForm() {
        return this.disbursementForm.get('personalPropertyDistributes') as FormArray;
    }


    checkForTotalAmount() {
        this.totalAmount = 0;
        this.disbursements = this.disbursementForm.value;
        this.disbursements.attorneyFees.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.disbursements.costsAndExpenses.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.disbursements.debtsAndClaims.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.disbursements.fiduciaryFees.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.disbursements.ohioFederalEstateTaxes.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.disbursements.otherDisbursements.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.disbursements.otherDistributionToBeneficiaries.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.disbursements.personalPropertyDistributes.forEach(x => {
            if (x.amount == undefined) x.amount = "0";
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
            this.totalAmount += Number(x.amount);
        });

        this.disbursements.realPropertyTransferreds.forEach(x => {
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


    getBeneficiaries() {

        if (this.matterModal.openingSurvey.openingClientDetails.didNotLeaveWill && this.matterModal.openingSurvey.decedentHeir.childrens != null) {

            this.matterModal.openingSurvey.decedentHeir.childrens.forEach((propertyName) => {
                if (propertyName.childrenName !== undefined) {
                    if (propertyName.isBenefiaciary === true) {
                        this.beneficiaries.push(propertyName.childrenName);
                    }
                }
            });
        }
        else {
            if (this.matterModal.openingSurvey.decedentHeir !== null && this.matterModal.openingSurvey.decedentHeir.childrens != null) {

                const isSpoursePresent = this.matterModal.openingSurvey.decedentHeir.childrens.filter((x: ISurveySpouseChildernModel) => x.relationship == 'Surviving Spouse' && !this.matterModal?.openingSurvey.decedentHeir?.spouseDetails[0]?.isDeceased);

                if (isSpoursePresent.length == 0 && this.matterModal.openingSurvey.decedentHeir != null && this.matterModal.openingSurvey.decedentHeir.spouseDetails.length > 0 && this.matterModal?.openingSurvey.decedentHeir?.spouseDetails[0]?.spouseName != undefined && !this.matterModal?.openingSurvey.decedentHeir?.spouseDetails[0]?.isDeceased) {
                    this.beneficiaries.push(this.matterModal?.openingSurvey.decedentHeir?.spouseDetails[0]?.spouseName)
                }
                this.matterModal.openingSurvey.decedentHeir.childrens.forEach((propertyName) => {
                    if (propertyName.childrenName !== undefined) {
                        this.beneficiaries.push(propertyName.childrenName);
                    }
                });
            }
        }


    }


    getRealEstates() {
        this.matterModal.openingSurvey.decedentAssets.realEstates.forEach((propertyName) => {
            if (propertyName.streetAddress1 != undefined && !propertyName.isDrafted)
                this.realEstateList.push(propertyName.streetAddress1);
        });
    }


    getMultiDropDownValues() {
        this.pokemonGroup.name = "Vehicle";
        let values1: values;
        this.pokemonGroups = [];

        this.matterModal.openingSurvey.decedentAssets.vehicalDetails.forEach((propertyName) => {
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

        this.matterModal.openingSurvey.decedentAssets.valuablePersonalProperties.forEach((propertyName) => {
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


    settingMultiSelectValues() {
        this.surveyModal.disbursements.personalPropertyDistributes.forEach((x: PersonalPropertyDistributed, index: number) => {
            const value = this.personalPropertyDistributesForm.controls[index].get("properties")
            value?.patchValue(x.properties[0]);
        });

    }


    remove(formDetails: any, key: any) {

        const vehicalDetailsArray = this.disbursementForm.get(`${key}`) as FormArray;
        // If 'No' is selected, clear the vehicalDetails FormArray
        while (vehicalDetailsArray.length > 0) {
            vehicalDetailsArray.removeAt(0);
            vehicalDetailsArray.clearValidators;
            this.checkForTotalAmount();
        }
    }


    getPersonalPropertysDetail(index: number) {
        if (this.previouslyCostsAndExpensesFeesForm.controls.length > 0 && this.previouslyCostsAndExpensesFeesForm.controls[index].get('docs') != null)
            return this.previouslyCostsAndExpensesFeesForm.controls[index].get('docs')?.value;
        else
            return this.previouslyCostsAndExpensesFeesForm;
    }

    deleteFile(i: number, fileName: string, documentType: string, list: IAttachment[], i2: number) {
        if (confirm("Are you sure to delete the file " + fileName)) {

            const list = this.disbursementForm.get(`${documentType}`) as FormArray;
            if (list.controls[i].get('docs') != null) {
                const filesList = list.controls[i].get('docs')?.value.splice(i2, 1);
                this.saveAccoutningSurveyByFetchForFile();
            }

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



    addItemPersonalPropertyncome(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        this.previouslyCostsAndExpensesFeesForm.controls[index].get('docs')?.patchValue([]);
        this.previouslyCostsAndExpensesFeesForm.controls[index].get('docs')?.patchValue(newItem);
        this.saveAccoutningSurveyByFetchForFile();

    }


    addItemDebtAndClaims(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        if (this.disbursementForm.get('debtsAndClaims') != null) {
            this.previouslyDebtsAndClaimsFeesForm.controls[index].get('docs')?.patchValue([]);;
            this.previouslyDebtsAndClaimsFeesForm.controls[index].get('docs')?.patchValue(newItem);
            this.saveAccoutningSurveyByFetchForFile();
        }

    }

    getDocumentName(getDocumentName: string, index: string) {
        return this.nameForPersonalProperty
    }


    getDocumentNameForDebt(getDocumentName: string, index: string) {
        return this.nameForDebtAndClaims
    }

    geDebtAndClaimssDetail(index: number) {
        if (this.previouslyDebtsAndClaimsFeesForm.controls[index].get('docs') != null)
            return this.previouslyDebtsAndClaimsFeesForm.controls[index].get('docs')?.value;
        else
            return this.previouslyDebtsAndClaimsFeesForm;
    }

    getOhioEstateTaxesDetail(index: number) {
        if (this.previouslyOhioFederalEstateTaxesFeesForm.controls.length > 0) {
            if (this.previouslyOhioFederalEstateTaxesFeesForm.controls[index].get('docs') != null)
                return this.previouslyOhioFederalEstateTaxesFeesForm.controls[index].get('docs')?.value;
            else
                return this.previouslyOhioFederalEstateTaxesFeesForm;
        }
        else {
            this.addDebtsAndClaimsFilledDetails();
            if (this.previouslyOhioFederalEstateTaxesFeesForm.controls[index].get('docs') != null)
                return this.previouslyOhioFederalEstateTaxesFeesForm.controls[index].get('docs')?.value;
            else
                return this.previouslyOhioFederalEstateTaxesFeesForm;
        }
    }

    getOhioAndFederalDebt(getDocumentName: string, index: string) {
        return this.nameForOhioAndFederal
    }


    addItemOhioAndFederal(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        this.previouslyOhioFederalEstateTaxesFeesForm.controls[index].get('docs')?.patchValue([]);
        this.previouslyOhioFederalEstateTaxesFeesForm.controls[index].get('docs')?.patchValue(newItem);
        this.saveAccoutningSurveyByFetchForFile();
    }


    getPersonalPropertyDistributeDetail(index: number) {
        if (this.personalPropertyDistributesForm.controls.length > 0 && this.personalPropertyDistributesForm.controls[index].get('docs') != null)
            return this.personalPropertyDistributesForm.controls[index].get('docs')?.value;
        else
            return this.personalPropertyDistributesForm;
    }

    getAssetDistributed(getDocumentName: string, index: string) {
        return this.nameForOassetDistributedProperty
    }

    getAssetDistributedDetail(index: number) {
        if (this.personalPropertyDistributesForm.controls[index].get('docs') != null)
            return this.personalPropertyDistributesForm.controls[index].get('docs')?.value;
        else
            return this.personalPropertyDistributesForm;
    }

    addItemAssetDistributed(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        this.personalPropertyDistributesForm.controls[index].get('docs')?.patchValue([]);
        this.personalPropertyDistributesForm.controls[index]?.get('docs')?.patchValue(newItem);
        this.saveAccoutningSurveyByFetchForFile();
    }

    getRealTransferdDetail(index: number) {
        if (this.realPropertyTransferedFeesForm.controls[index].get('docs') != null)
            return this.realPropertyTransferedFeesForm.controls[index].get('docs')?.value;
        else
            return this.realPropertyTransferedFeesForm;
    }

    addRealTransferDistributed(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        this.realPropertyTransferedFeesForm.controls[index].get('docs')?.patchValue([]);
        this.realPropertyTransferedFeesForm.controls[index].get('docs')?.patchValue(newItem);
        this.saveAccoutningSurveyByFetchForFile();
    }

    getRealTranfered(getDocumentName: string, index: string) {
        return this.nameForrealPropertyTranferedProperty
    }

    getOtherDisturbionToBeneficaryDetail(index: number) {
        if (this.OtherDisbursemanetToBeneficiariesFeesForm.controls.length > 0 && this.OtherDisbursemanetToBeneficiariesFeesForm.controls[index].get('docs') != null)
            return this.OtherDisbursemanetToBeneficiariesFeesForm.controls[index].get('docs')?.value;
        else
            return this.OtherDisbursemanetToBeneficiariesFeesForm;
    }

    addOtherDisturbionToBeneficary(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        this.OtherDisbursemanetToBeneficiariesFeesForm.controls[index].get('docs')?.patchValue([]);
        this.OtherDisbursemanetToBeneficiariesFeesForm.controls[index].get('docs')?.patchValue(newItem);
        this.saveAccoutningSurveyByFetchForFile();
    }

    getOtherDistribionToBeneficaryDistributed(getDocumentName: string, index: string) {
        return this.nameForotherDistributionsToBeneficaries
    }

    getOtherDistributionDetail(index: number) {
        if (this.previouslyOtherDisbursementsForm.controls.length > 0 && this.previouslyOtherDisbursementsForm.controls[index].get('docs') != null)
            return this.previouslyOtherDisbursementsForm.controls[index].get('docs')?.value;
        else
            return this.previouslyOtherDisbursementsForm;
    }

    addOtherDistribution(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForPersonalProperty = newItem;
        this.previouslyOtherDisbursementsForm.controls[index].get('docs')?.patchValue([]);
        this.previouslyOtherDisbursementsForm.controls[index].get('docs')?.patchValue(newItem);
        this.saveAccoutningSurveyByFetchForFile();
    }

    getOtherDistribionDistributed(getDocumentName: string, index: string) {
        return this.nameForotherDistributionsLastQuestionToBeneficaries
    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'accounting-disbursement',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }

    checkingForRealPropertySold(realProperty: any): boolean {
        const soldRealProperties = this.matterModal.accountingSurvey.receipts.soldRealProperties;
        if (!soldRealProperties) return true; // If no sold properties, allow selection

        // Return true if realProperty is present in any soldRealProperties.property
        return !soldRealProperties?.some((item: any) => item.property === realProperty);
    }

    checkingForPersonalPropertySold(option: any, groupName: string): boolean {
        const soldPersonalProperties = this.matterModal.accountingSurvey.receipts.soldPersonalProperties;
        if (!soldPersonalProperties) return true; // If no sold properties, allow selection

        // Find if the property is sold in the given group
        return !soldPersonalProperties.some(
            (item: any) => item.property === option.value
        );
    }



    async saveAccoutningSurveyByFetchForFile() {

        this.disbursementForm.updateValueAndValidity();
        if (this.disbursementForm.valid) {
            //this.removingCommasFromAmount();
            this.isSubmitted = true;
            this.isFormValid = true;
            this.surveyModal.disbursements = this.disbursementForm.value;
            const model = this.surveyModal;
            model.documentKey = this.surveyModal.documentKey;
            model.documents = [];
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

                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
            }

        }
        else {

            this.isSubmitted = false;
            this.disbursementForm.updateValueAndValidity();
            this.toast = {
                message: 'Please fill all required fields!',
                title: 'Error',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

        }
    }

}