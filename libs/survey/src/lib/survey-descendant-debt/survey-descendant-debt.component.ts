/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { AutoLoan, ChildSupportDetail, CreditCardBills, IInventorySurveyDecedentDeptModel, IInventorySurveyModel, IRSData, MedicalProviders, OtherDebts, OwesUnpaidJudgments, PersonDetailWhoReimburseFuneral, PersonalLoans, UnpaidPropertyTaxDetail, UtilityBills } from '../model/api.interface';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { SAVE_INVENTORY_SURVERY } from '../graphQL/mutation';
import { LoaderService } from '../service/loader.service';
import { validate } from 'graphql';
import { SearchableDropdownComponent } from '../searchable-dropdown/searchable-dropdown.component';
import { ZipcodeValidators } from '../directives/zipcode.validators';
import { NumericDirective } from '../directives/numeric.directive';

@Component({
    selector: 'app-survey-descendant-debt',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, SearchableDropdownComponent, NumericDirective],
    templateUrl: './survey-descendant-debt.component.html',
    styleUrls: ['./survey-descendant-debt.component.scss'],
    providers: [CurrencyPipe]
})
export class SurveyDescendantDebtComponent implements OnInit {
    countyList: OptionList[] = [];
    isSubmitted: boolean;
    apiUrl!: string;
    @Input() activeStep = 0;
    @Input() isReadOnlyMode = false;
    @Input() surveyTypeId = '';
    @Input() surveyModal = {} as IInventorySurveyModel;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    debtInfoData: IInventorySurveyDecedentDeptModel = new IInventorySurveyDecedentDeptModel();
    decendentDebtForm!: FormGroup
    isValid: boolean;
    toast: any;
    isDataSaved: any;
    tenantId: string;
    isContactDisabled: boolean;
    constructor(private toastr: ToastrService, private $fb: FormBuilder, private loader: LoaderService, private currencyPipe: CurrencyPipe,) { this.isValid = true; this.isDataSaved = false; this.tenantId = ''; this.isSubmitted = false; this.isContactDisabled = false; this.checkingForMatterStage(); }




    ngOnInit(): void {
        this.countyNameDropDown();
        this.debtInfoData = this.surveyModal.decedentDept;
        this.initDescendentDebtForm();
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
    }

    initDescendentDebtForm() {
        this.decendentDebtForm = this.$fb.group({
            anyPersonWhoReimburseFuneral: [null],
            personDetailWhoReimburses: this.$fb.array([]),
            wasDeceasedOnMedicaid: [null],
            estimatedAmount: [null],
            anyUnpaidMortgages: [null],
            unpaidMortgages: this.$fb.array([]),
            anyUnpaidPropertyTaxes: [null],
            unpaidPropertyTaxes: this.$fb.array([]),
            anyUnpaidAutoLoan: [null],
            autoLoans: this.$fb.array([]),

            anyUnpaidMedicalBills: [null],
            medicalProviders: this.$fb.array([]),

            anyUnpaidCreditCardBills: [null],
            creditCardBills: this.$fb.array([]),

            anyUnpaidUtilityBills: [null],
            utilityBills: this.$fb.array([]),

            anyUnpaidPersonalLoan: [null],
            personalLoans: this.$fb.array([]),

            anyOwesIRSBackTax: [null],
            irsBackTaxes: this.$fb.array([]),

            anyOwesUnpaidCourtJudgments: [null],
            unpaidJudgments: this.$fb.array([]),


            anyPendingLawsuits: [null],
            pendingLawsuits: this.$fb.array([]),


            owesAnyUnpaidChildSupport: [null],
            childSupports: this.$fb.array([]),

            anyOtherDebt: [null],
            otherDebts: this.$fb.array([])
        })


        this.populatePersonalDetails();
        this.updatePersonalDetailsForm();

        this.updateEstimatedAmount();

        this.populateMoratgesDetails();
        this.updateMoratagesDetailsForm();

        this.populateUnpaidPropertyDetails();
        this.updateUnpaidDetailsForm();

        this.populateUnpaidLoanDetails();
        this.updateUnpaidLoanDetailsForm();

        this.populateUnpaidMedicalDetails();
        this.updateUnpaidMedicalDetailsForm();

        this.populateUnpaidCreditCardDetails();
        this.updateUnpaidCreditDetailsForm();

        this.populateUtilityDetails();
        this.updateUnpaidUtilityForm();

        this.populatePersonalDataDetails();
        this.updatePersonalForm();



        this.populateIRSBankDetails();
        this.updateIRISBankData();

        this.populateCourtDataDetails();
        this.updatePersonalCourtForm();


        this.populateLawDataDetails();
        this.updateLawForm();

        this.populateOwesDetailsForm();
        this.updateOwesDetailForm();


        this.populateDebtDetailsForm();
        this.updateDebtDetailForm();

    }




    /////////start DescendentDebt///////////////////

    get personDetailForm() {
        return this.decendentDebtForm.get('personDetailWhoReimburses') as FormArray
    }


    private populatePersonalDetails() {
        if (this.debtInfoData != null && this.debtInfoData.personDetailWhoReimburses != null) {
            this.debtInfoData.personDetailWhoReimburses.map(personal => this.createpersonalFormGroup(personal))
            const formArray = this.personDetailForm;
            this.decendentDebtForm.setControl('personDetailWhoReimburses', formArray);
            this.personDetailForm.controls.forEach((control) => {
                control.get("name")?.addValidators(Validators.required);
                control.get("amount")?.addValidators(Validators.required);
            });
        }
    }

    private createpersonalFormGroup(personal: PersonDetailWhoReimburseFuneral): FormGroup {
        return this.$fb.group({
            name: [personal.name, Validators.required],
            amount: [personal.amount, Validators.required]
        });
    }

    addpersonalDetailsData() {
        this.personDetailForm.push(this.createpersonalFormGroup(new PersonDetailWhoReimburseFuneral()));
        this.personDetailForm.controls.forEach((control) => {
            control.get("name")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    removechildernDetails(index: number) {
        this.personDetailForm.removeAt(index);
    }

    updatePersonalDetailsForm() {
        if (this.debtInfoData != null && this.debtInfoData.anyPersonWhoReimburseFuneral != null) {
            this.decendentDebtForm.controls['anyPersonWhoReimburseFuneral'].setValue(this.debtInfoData.anyPersonWhoReimburseFuneral);
            const personalArray = this.debtInfoData.personDetailWhoReimburses?.map((personal: any) => this.$fb.group({
                name: [personal.name, [Validators.required]],
                amount: [personal.amount, [Validators.required]]
            }));
            this.decendentDebtForm.setControl('personDetailWhoReimburses', this.$fb.array(personalArray));
        }
    }

    ////////////////////////////////////End Personal DetailsForm///////////////////////////


    updateEstimatedAmount() {
        if (this.debtInfoData != null && this.debtInfoData.wasDeceasedOnMedicaid != null) {
            this.decendentDebtForm.controls['wasDeceasedOnMedicaid'].setValue(this.debtInfoData.wasDeceasedOnMedicaid);
            this.decendentDebtForm.controls['estimatedAmount'].setValue(this.debtInfoData.estimatedAmount);
            if (this.debtInfoData.wasDeceasedOnMedicaid) {
                this.decendentDebtForm.controls['estimatedAmount'].addValidators(Validators.required);
            }
        }
    }

    ////////////////////////////////////////unpaid Mortages/////////////////////

    get unpaidMortagesForm() {
        return this.decendentDebtForm.get('unpaidMortgages') as FormArray
    }

    private populateMoratgesDetails() {
        if (this.debtInfoData != null && this.debtInfoData.unpaidMortgages != null) {
            this.debtInfoData.unpaidMortgages.map(mortages => this.createMortagesFormGroup(mortages))
            const formArray = this.unpaidMortagesForm;
            this.decendentDebtForm.setControl('unpaidMortgages', formArray);
        }
    }

    private createMortagesFormGroup(unpaid: UnpaidPropertyTaxDetail): FormGroup {
        return this.$fb.group({
            balanceOwed: [unpaid.balanceOwed],
            streetAddress1: [unpaid.streetAddress1],
            streetAddress2: [unpaid.streetAddress1],
            state: ['OH'],
            country: ['US'],
            zipCode: [unpaid.zipCode, [ZipcodeValidators.zipcode(true), Validators.minLength(5)]],
            city: [unpaid.city],
            addressType: [unpaid.addressType],
            isPrimary: [unpaid.isPrimary],
            county: [unpaid.county ? unpaid.county : 'Franklin']
        });
    }

    addMotrtagesDetailsData() {
        this.unpaidMortagesForm.push(this.createMortagesFormGroup(new UnpaidPropertyTaxDetail()));


        this.unpaidMortagesForm.controls.forEach((control) => {
            control.get("balanceOwed")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators([ZipcodeValidators.zipcode(true), Validators.minLength(5)]);
            control.get("city")?.addValidators(Validators.required);
            // control.get("county")?.addValidators(Validators.required);
        });
    }

    removeMoratgaesDetails(index: number) {
        this.unpaidMortagesForm.removeAt(index);
    }

    updateMoratagesDetailsForm() {
        if (this.debtInfoData != null && this.debtInfoData.anyUnpaidMortgages != null) {
            this.decendentDebtForm.controls['anyUnpaidMortgages'].setValue(this.debtInfoData.anyUnpaidMortgages);
            const unpaidArray = this.debtInfoData.unpaidMortgages?.map((unpaid: any) => this.$fb.group({
                balanceOwed: [unpaid.balanceOwed, [Validators.required]],
                streetAddress1: [unpaid.streetAddress1, [Validators.required]],
                streetAddress2: [unpaid.streetAddress1],
                state: [unpaid.state, [Validators.required]],
                country: [unpaid.country, [Validators.required]],
                zipCode: [unpaid.zipCode, [ZipcodeValidators.zipcode(true), Validators.minLength(5)]],
                city: [unpaid.city, [Validators.required]],
                addressType: [unpaid.addressType],
                isPrimary: [unpaid.isPrimary],
                county: [unpaid.county]
            }));
            this.decendentDebtForm.setControl('unpaidMortgages', this.$fb.array(unpaidArray));
        }
    }




    //////////////////////////////////////end unpaid Mortages////////////////////

    // "anyUnpaidPropertyTaxes"
    // "unpaidPropertyTaxes":
    ///////////////////////////////////start UnpaidPropertyTaxes///////////////////////
    get unpaidPropertyForm() {
        return this.decendentDebtForm.get('unpaidPropertyTaxes') as FormArray
    }

    private populateUnpaidPropertyDetails() {
        if (this.debtInfoData != null && this.debtInfoData.unpaidPropertyTaxes != null) {
            this.debtInfoData.unpaidPropertyTaxes.map(unpaid => this.createUnpaidPropertyFormGroup(unpaid))
            const formArray = this.unpaidPropertyForm;
            this.decendentDebtForm.setControl('unpaidPropertyTaxes', formArray);
        }
    }

    private createUnpaidPropertyFormGroup(unpaid: UnpaidPropertyTaxDetail): FormGroup {
        return this.$fb.group({
            balanceOwed: [unpaid.balanceOwed, [Validators.required]],
            streetAddress1: [unpaid.streetAddress1, [Validators.required]],
            streetAddress2: [unpaid.streetAddress1],
            state: ['OH', [Validators.required]],
            country: ['US', [Validators.required]],
            zipCode: [unpaid.zipCode, [ZipcodeValidators.zipcode(true), Validators.minLength(5)]],
            city: [unpaid.city, [Validators.required]],
            addressType: [unpaid.addressType],
            isPrimary: [unpaid.isPrimary],
            county: [unpaid.county ? unpaid.county : 'Franklin']
        });
    }

    addUnpaidDetailsData() {

        this.unpaidPropertyForm.push(this.createUnpaidPropertyFormGroup(new UnpaidPropertyTaxDetail()))

        this.unpaidPropertyForm.controls.forEach((control) => {
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators([ZipcodeValidators.zipcode(true), Validators.minLength(5)]);
            control.get("balanceOwed")?.addValidators(Validators.required);
            control.get("balanceOwed")?.addValidators(Validators.required);
            // control.get("county")?.addValidators(Validators.required);
        });
    }

    removeUnpaidDetails(index: number) {
        this.unpaidPropertyForm.removeAt(index);
        this.unpaidPropertyForm.controls.forEach((control) => {
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators([ZipcodeValidators.zipcode(true), Validators.minLength(5)]);
            control.get("balanceOwed")?.addValidators(Validators.required);
            control.get("balanceOwed")?.addValidators(Validators.required);
            // control.get("county")?.addValidators(Validators.required);
        });
    }

    updateUnpaidDetailsForm() {
        this.decendentDebtForm.controls['anyUnpaidPropertyTaxes'].setValue(this.debtInfoData.anyUnpaidPropertyTaxes);
        const unpaidArray = this.debtInfoData.unpaidPropertyTaxes?.map((unpaid: any) => this.$fb.group({
            balanceOwed: [unpaid.balanceOwed],
            streetAddress1: [unpaid.streetAddress1],
            streetAddress2: [unpaid.streetAddress1],
            state: [unpaid.state],
            country: [unpaid.country],
            zipCode: [unpaid.zipCode, [ZipcodeValidators.zipcode(true), Validators.minLength(5)]],
            city: [unpaid.city],
            addressType: [unpaid.addressType],
            isPrimary: [unpaid.isPrimary],
            county: [unpaid.county]
        }));
        this.decendentDebtForm.setControl('unpaidPropertyTaxes', this.$fb.array(unpaidArray));
    }

    ////////////////////////////////// end UnpaidPropertyTaxes ////////////////////////


    ///////////////////////// /////Auto Paid Loan//////////////////////////////
    get unpaidAutoLoanForm() {
        return this.decendentDebtForm.get('autoLoans') as FormArray
    }

    private populateUnpaidLoanDetails() {
        if (this.debtInfoData != null && this.debtInfoData.autoLoans != null) {
            this.debtInfoData.autoLoans.map(loan => this.createUnpaidLoanFormGroup(loan))
            const formArray = this.unpaidAutoLoanForm;
            this.decendentDebtForm.setControl('autoLoans', formArray);
        }
    }

    private createUnpaidLoanFormGroup(loan: AutoLoan): FormGroup {
        return this.$fb.group({
            autoName: [loan.autoName, [Validators.required]],
            year: [loan.year, [Validators.required]],
            make: [loan.make, [Validators.required]],
            amountOwed: [loan.amountOwed, [Validators.required]],
        });
    }

    addUnpaidLoanDetailsData() {
        this.unpaidAutoLoanForm.push(this.createUnpaidLoanFormGroup(new AutoLoan()));
        this.unpaidAutoLoanForm.controls.forEach((control) => {
            control.get("autoName")?.addValidators(Validators.required);
            control.get("year")?.addValidators(Validators.required);
            control.get("make")?.addValidators(Validators.required);
            control.get("amountOwed")?.addValidators(Validators.required);
        });
    }

    removeUnpaidLoanDetails(index: number) {
        this.unpaidAutoLoanForm.removeAt(index);
    }

    updateUnpaidLoanDetailsForm() {
        this.decendentDebtForm.controls['anyUnpaidAutoLoan'].setValue(this.debtInfoData.anyUnpaidAutoLoan);
        const unLoansArray = this.debtInfoData.autoLoans?.map((loan: any) => this.$fb.group({
            autoName: [loan.autoName, [Validators.required]],
            year: [loan.year, [Validators.required]],
            make: [loan.make, [Validators.required]],
            amountOwed: [loan.amountOwed, [Validators.required]],
        }));
        this.decendentDebtForm.setControl('autoLoans', this.$fb.array(unLoansArray));
    }
    //////////////////////////////End Paid Loan//////////////////////////////


    /////Medical Bills////////////////////



    get UnpaidMedicalForm() {
        return this.decendentDebtForm.get('medicalProviders') as FormArray
    }

    private populateUnpaidMedicalDetails() {
        if (this.debtInfoData != null && this.debtInfoData.medicalProviders != null) {
            this.debtInfoData.medicalProviders.map(medical => this.createUnpaidMedicalFormGroup(medical))
            const formArray = this.unpaidAutoLoanForm;
            this.decendentDebtForm.setControl('medicalProviders', formArray);
        }
    }

    private createUnpaidMedicalFormGroup(medical: MedicalProviders): FormGroup {
        return this.$fb.group({
            providerName: [medical.providerName, [Validators.required]],
            amount: [medical.amount, [Validators.required]]
        });
    }

    addUnpaidMedicalDetailsData() {

        this.UnpaidMedicalForm.push(this.createUnpaidMedicalFormGroup(new MedicalProviders()));
        this.UnpaidMedicalForm.controls.forEach((control) => {
            control.get("providerName")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    removeUnpaidMedicalDetails(index: number) {
        this.UnpaidMedicalForm.removeAt(index);
    }

    updateUnpaidMedicalDetailsForm() {
        this.decendentDebtForm.controls['anyUnpaidMedicalBills'].setValue(this.debtInfoData.anyUnpaidMedicalBills);
        const unLoansArray = this.debtInfoData.medicalProviders?.map((medical: any) => this.$fb.group({
            providerName: [medical.providerName],
            amount: [medical.amount]
        }));
        this.decendentDebtForm.setControl('medicalProviders', this.$fb.array(unLoansArray));
    }

    //////End Medical Bills///////////////

    /////start Credit Card //////////////////////////////
    get unpaidCreditCardForm() {
        return this.decendentDebtForm.get('creditCardBills') as FormArray
    }


    private populateUnpaidCreditCardDetails() {
        if (this.debtInfoData != null && this.debtInfoData.creditCardBills != null) {
            this.debtInfoData.creditCardBills.map(credit => this.createUnpaidCreditFormGroup(credit))
            const formArray = this.unpaidCreditCardForm;

            this.unpaidCreditCardForm.controls.forEach((control) => {
                control.get("cardName")?.addValidators(Validators.required);
                control.get("balanceOwed")?.addValidators(Validators.required);
            });
            this.decendentDebtForm.setControl('creditCardBills', formArray);
        }
    }

    private createUnpaidCreditFormGroup(credit: CreditCardBills): FormGroup {
        return this.$fb.group({
            cardName: [credit.cardName, [Validators.required]],
            balanceOwed: [credit.balanceOwed, [Validators.required]]
        });
    }

    addUnpaidCreditDetailsData() {
        this.unpaidCreditCardForm.push(this.createUnpaidCreditFormGroup(new CreditCardBills()));
        this.unpaidCreditCardForm.controls.forEach((control) => {
            control.get("cardName")?.addValidators(Validators.required);
            control.get("balanceOwed")?.addValidators(Validators.required);
        });
    }

    removeUnpaidCReditDetails(index: number) {
        this.unpaidCreditCardForm.removeAt(index);
    }

    updateUnpaidCreditDetailsForm() {
        this.decendentDebtForm.controls['anyUnpaidCreditCardBills'].setValue(this.debtInfoData.anyUnpaidCreditCardBills);
        const unCreditArray = this.debtInfoData.creditCardBills?.map((credit: any) => this.$fb.group({
            cardName: [credit.cardName, [Validators.required]],
            balanceOwed: [credit.balanceOwed, [Validators.required]]
        }));
        this.decendentDebtForm.setControl('creditCardBills', this.$fb.array(unCreditArray));
    }
    //////end Credit Card ///////////////////////////////realEstateTransfer

    /////////////utility Bills///////////////////////////
    get unpaidUtilityForm() {
        return this.decendentDebtForm.get('utilityBills') as FormArray
    }

    get irsDataForm() {
        return this.decendentDebtForm.get('irsBackTaxes') as FormArray
    }


    private populateUtilityDetails() {
        if (this.debtInfoData != null && this.debtInfoData.utilityBills != null) {
            this.debtInfoData.utilityBills.map(utility => this.createUtilityFormGroup(utility))
            const formArray = this.unpaidUtilityForm;
            this.decendentDebtForm.setControl('utilityBills', formArray);
        }
    }

    private createUtilityFormGroup(utilityBills: UtilityBills): FormGroup {
        return this.$fb.group({
            utilityName: [utilityBills.utilityName, [Validators.required]],
            amountOwed: [utilityBills.amountOwed, [Validators.required]]
        });
    }


    private createIRSFormGroup(utilityBills: IRSData): FormGroup {
        return this.$fb.group({
            description: [utilityBills.description, [Validators.required]],
            owesIRSBackTaxAmount: [utilityBills.owesIRSBackTaxAmount, [Validators.required]]
        });
    }


    addUnpaidUtilityData() {
        this.unpaidUtilityForm.push(this.createUtilityFormGroup(new UtilityBills()));
        this.unpaidUtilityForm.controls.forEach((control) => {
            control.get("utilityName")?.addValidators(Validators.required);
            control.get("amountOwed")?.addValidators(Validators.required);
        });
    }


    addIRSData() {

        this.irsDataForm.push(this.createIRSFormGroup(new IRSData()));
        this.irsDataForm.controls.forEach((control) => {
            control.get("description")?.addValidators(Validators.required);
            control.get("owesIRSBackTaxAmount")?.addValidators(Validators.required);
        });
    }

    removeUnpaidUtilityDetails(index: number) {
        this.unpaidUtilityForm.removeAt(index);
    }

    updateUnpaidUtilityForm() {
        this.decendentDebtForm.controls['anyUnpaidUtilityBills'].setValue(this.debtInfoData.anyUnpaidUtilityBills);
        const unUtilityArray = this.debtInfoData.utilityBills?.map((utilityBills: any) => this.$fb.group({
            utilityName: [utilityBills.utilityName, [Validators.required]],
            amountOwed: [utilityBills.amountOwed, [Validators.required]]
        }));
        this.decendentDebtForm.setControl('utilityBills', this.$fb.array(unUtilityArray));
    }
    ///////////// end Utility Bills/////////////////////


    get unpaidPersonalForm() {
        return this.decendentDebtForm.get('personalLoans') as FormArray
    }

    get owesIRSForm() {
        return this.decendentDebtForm.get('irsBackTaxes') as FormArray
    }


    private populatePersonalDataDetails() {
        if (this.debtInfoData != null && this.debtInfoData.personalLoans != null) {
            this.debtInfoData.personalLoans.map(personal => this.createPersonalFormGroup(personal))
            const formArray = this.unpaidPersonalForm;
            this.decendentDebtForm.setControl('personalLoans', formArray);
        }
    }

    private createPersonalFormGroup(personal: PersonalLoans): FormGroup {
        return this.$fb.group({
            name: [personal.name, [Validators.required]],
            loanAmount: [personal.loanAmount, [Validators.required]]
        });
    }

    addPersonalData() {

        this.unpaidPersonalForm.push(this.createPersonalFormGroup(new PersonalLoans()));

        this.unpaidPersonalForm.controls.forEach((control) => {
            control.get("name")?.addValidators(Validators.required);
            control.get("loanAmount")?.addValidators(Validators.required);
        });
    }



    removePersonalDetails(index: number) {
        this.unpaidPersonalForm.removeAt(index);
    }

    removeIrsDetails(index: number) {
        this.irsDataForm.removeAt(index);
    }

    updatePersonalForm() {
        this.decendentDebtForm.controls['anyUnpaidPersonalLoan'].setValue(this.debtInfoData.anyUnpaidPersonalLoan);
        const unUtilityArray = this.debtInfoData.personalLoans?.map((personal: any) => this.$fb.group({
            name: [personal.name, [Validators.required]],
            loanAmount: [personal.loanAmount, [Validators.required]]
        }));
        this.decendentDebtForm.setControl('personalLoans', this.$fb.array(unUtilityArray));
    }

    //////////////////////////IRIS fORM/////////////


    populateIRSBankDetails() {
        if (this.debtInfoData != null && this.debtInfoData.irsBackTaxes == null) {
            this.debtInfoData.irsBackTaxes = [];
        }

        if (this.debtInfoData != null && this.debtInfoData.irsBackTaxes != null) {
            this.debtInfoData.irsBackTaxes.map(irsBackTax => this.createIRSFormGroup(irsBackTax))
            const formArray = this.irsDataForm;
            this.decendentDebtForm.setControl('irsBackTaxes', formArray);
        }
        else {
            this.debtInfoData.irsBackTaxes = [];
            //this.debtInfoData.irsBackTaxes.push(new IRSData());
        }

    }

    updateIRISBankData() {
        this.decendentDebtForm.controls['anyOwesIRSBackTax'].setValue(this.debtInfoData.anyOwesIRSBackTax);
        const irsBankArray = this.debtInfoData.irsBackTaxes?.map((personal: any) => this.$fb.group({
            description: [personal.description, [Validators.required]],
            owesIRSBackTaxAmount: [personal.owesIRSBackTaxAmount, [Validators.required]]
        }));
        this.decendentDebtForm.setControl('irsBackTaxes', this.$fb.array(irsBankArray));
    }

    /////////////////////////END IRIS FORM/////////

    ////////////////////////start court judgements/////////////////////

    get courtJudgementForm() {
        return this.decendentDebtForm.get('unpaidJudgments') as FormArray
    }


    private populateCourtDataDetails() {
        if (this.debtInfoData != null && this.debtInfoData.unpaidJudgments != null) {
            this.debtInfoData.unpaidJudgments.map(judgements => this.createCourtgroup(judgements))
            const formArray = this.courtJudgementForm;
            this.decendentDebtForm.setControl('unpaidJudgments', formArray);
        }
    }

    private createCourtgroup(judgement: OwesUnpaidJudgments): FormGroup {
        return this.$fb.group({
            courtCase: [judgement.CourtCase, [Validators.required]],
            courtName: [judgement.CourtName, [Validators.required]],
            amountOwe: [judgement.AmountOwe],
            judgmentAmountFee: [judgement.judgmentAmountFee]
        });
    }

    addPersonalCourtData() {
        this.courtJudgementForm.push(this.createCourtgroup(new OwesUnpaidJudgments()));

        this.courtJudgementForm.controls.forEach((control) => {
            control.get("courtCase")?.addValidators(Validators.required);
            control.get("courtName")?.addValidators(Validators.required);

        });
    }

    removePersonalCourtDetails(index: number) {
        this.courtJudgementForm.removeAt(index);
    }

    updatePersonalCourtForm() {
        this.decendentDebtForm.controls['anyOwesUnpaidCourtJudgments'].setValue(this.debtInfoData.anyOwesUnpaidCourtJudgments);
        const unJudgmentArray = this.debtInfoData.unpaidJudgments?.map((judgement: any) => this.$fb.group({
            courtCase: [judgement.courtCase, [Validators.required]],
            courtName: [judgement.courtName, [Validators.required]],
            amountOwe: [judgement.amountOwe],
            judgmentAmountFee: [judgement.judgmentAmountFee]
        }));
        this.decendentDebtForm.setControl('unpaidJudgments', this.$fb.array(unJudgmentArray));
    }

    ////////////////////////end court judgements//////////////////////


    get lawSuitForm() {
        return this.decendentDebtForm.get('pendingLawsuits') as FormArray
    }


    private populateLawDataDetails() {
        if (this.debtInfoData != null && this.debtInfoData.pendingLawsuits != null) {
            this.debtInfoData.pendingLawsuits.map(lawSuits => this.createLawgroup(lawSuits))
            const formArray = this.lawSuitForm;
            this.decendentDebtForm.setControl('pendingLawsuits', formArray);
        }
    }

    private createLawgroup(pending: OwesUnpaidJudgments): FormGroup {
        return this.$fb.group({
            courtCase: [pending.CourtCase, [Validators.required]],
            courtName: [pending.CourtName, [Validators.required]],
            amountOwe: [pending.AmountOwe],
            judgmentAmountFee: [pending.judgmentAmountFee]
        });
    }

    addLawPersonalData() {
        this.lawSuitForm.push(this.createLawgroup(new OwesUnpaidJudgments()));

        this.lawSuitForm.controls.forEach((control) => {
            control.get("courtCase")?.addValidators(Validators.required);
            control.get("courtName")?.addValidators(Validators.required);
        });
    }

    removePersonalDataDetails(index: number) {
        this.lawSuitForm.removeAt(index);
    }

    updateLawForm() {
        this.decendentDebtForm.controls['anyPendingLawsuits'].setValue(this.debtInfoData.anyPendingLawsuits);
        const unPendingArray = this.debtInfoData.pendingLawsuits?.map((judgement: any) => this.$fb.group({
            courtCase: [judgement.courtCase, [Validators.required]],
            courtName: [judgement.courtName, [Validators.required]],
            amountOwe: [judgement.amountOwe],
            judgmentAmountFee: [judgement.judgmentAmountFee]
        }));
        this.decendentDebtForm.setControl('pendingLawsuits', this.$fb.array(unPendingArray));
    }


    //////////////////////////////owsDetail Form/////////////////////////////
    get owesDetailForm() {
        return this.decendentDebtForm.get('childSupports') as FormArray;
    }


    private populateOwesDetailsForm() {
        if (this.debtInfoData != null && this.debtInfoData.childSupports != null) {
            this.debtInfoData.childSupports.map(child => this.createOwesDetailForm(child))
            const formArray = this.owesDetailForm;
            this.decendentDebtForm.setControl('childSupports', formArray);
        }
    }


    private createOwesDetailForm(child: ChildSupportDetail) {
        return this.$fb.group({
            estimatedAmount: [child.estimatedAmount, Validators.required],
            personOwed: [child.personOwed, Validators.required],
            childName: [child.childName, Validators.required]
        });
    }


    addOwesDetailData() {
        this.owesDetailForm.push(this.createOwesDetailForm(new ChildSupportDetail()));

        this.owesDetailForm.controls.forEach((control) => {
            control.get("estimatedAmount")?.addValidators(Validators.required);
            control.get("personOwed")?.addValidators(Validators.required);
            control.get("childName")?.addValidators(Validators.required);
        });
    }

    removeOwesDataDetails(index: number) {
        this.owesDetailForm.removeAt(index);
    }

    updateOwesDetailForm() {
        this.decendentDebtForm.controls['owesAnyUnpaidChildSupport'].setValue(this.debtInfoData.owesAnyUnpaidChildSupport);
        const unchildArray = this.debtInfoData.childSupports?.map((child: any) => this.$fb.group({
            estimatedAmount: [child.estimatedAmount, [Validators.required]],
            personOwed: [child.personOwed, [Validators.required]],
            childName: [child.childName, [Validators.required]]
        }));
        this.decendentDebtForm.setControl('childSupports', this.$fb.array(unchildArray));
    }

    //////////////////////////////DEbt Form////////////////////////////

    get debtDetailsForm() {
        return this.decendentDebtForm.get('otherDebts') as FormArray;
    }

    private populateDebtDetailsForm() {
        if (this.debtInfoData != null && this.debtInfoData.otherDebts != null) {
            this.debtInfoData.otherDebts.map(debt => this.createDebtDetailForm(debt))
            const formArray = this.debtDetailsForm;
            this.decendentDebtForm.setControl('otherDebts', formArray);
        }
    }


    private createDebtDetailForm(dept: OtherDebts) {
        return this.$fb.group({
            creditorName: [dept.creditorName, [Validators.required]],
            amount: [dept.amount, [Validators.required]]
        });
    }


    adddeptDetailData() {
        this.debtDetailsForm.push(this.createDebtDetailForm(new OtherDebts()));

        this.debtDetailsForm.controls.forEach((control) => {
            control.get("creditorName")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    removeDeptDataDetails(index: number) {
        this.debtDetailsForm.removeAt(index);
    }

    updateDebtDetailForm() {
        this.decendentDebtForm.controls['anyOtherDebt'].setValue(this.debtInfoData.anyOtherDebt);
        const unDeptArray = this.debtInfoData.otherDebts?.map((dept: any) => this.$fb.group({
            creditorName: [dept.creditorName],
            amount: [dept.amount]
        }));
        this.decendentDebtForm.setControl('otherDebts', this.$fb.array(unDeptArray));
    }

    remove(formDetails: any, key: any) {
        this.decendentDebtForm.get(`${key}`)?.valueChanges.subscribe((value) => {
            const vehicalDetailsArray = this.decendentDebtForm.get(`${formDetails}`) as FormArray;
            if (!value) {
                // If 'No' is selected, clear the vehicalDetails FormArray
                while (vehicalDetailsArray.length > 0) {
                    vehicalDetailsArray.removeAt(0);
                    vehicalDetailsArray.clearValidators;
                }
            }
        });
    }


    goToNextStep(): void {
        this.emitStepChange.emit(this.activeStep + 1);
    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'inventory-decedent-debt',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }


    async saveOpeningSurveyByFetch() {

        this.surveyModal.decedentDept = this.decendentDebtForm.value;
        if (this.decendentDebtForm.valid) {
            this.isSubmitted = false;
            if (this.isValid) {
                this.toast = {
                    message: 'Survey Updated Successfully!',
                    title: 'Success',
                    type: "s",
                    ic: {
                        timeOut: 2500,
                        closeButton: true,
                    } as IndividualConfig,
                };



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
                    this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
                    const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                        selectedRoute: 'inventory-decedent-debt',
                        isNavigateToNext: true
                    } });
                    window.dispatchEvent(customEvent);
                    this.toastr.success(
                        this.toast.message,
                        this.toast.title,
                        this.toast.ic,
                    );
                    setTimeout(() => {
                        this.loader.setLoading(false)
                    }, 2000)
                    this.goToNextStep();
                }
                else {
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
                this.isSubmitted = true;
                this.decendentDebtForm.updateValueAndValidity();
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
        else {
            this.isSubmitted = true;
            this.decendentDebtForm.updateValueAndValidity();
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

    validateOnlyNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false
        }
        return true
    }

    validateNoRoundOff(e: any, index: number, formfield: string, formArrayName: string) {
        if (e.target.value == '') {
            console.log('');
        }
        else {
            const unFormattedValue = e.target.value.replace(',', '');
            const decimalFixedValue = Number.parseFloat(unFormattedValue).toFixed(2);
            e.target.value = decimalFixedValue;
            e.target.value = this.getFormattedValueWithoutValue(decimalFixedValue);
        }
    }

    validateNoRoundOffForNoArray(e: any, index: number, formfield: string, formArrayName: string) {
        if (e.target.value == '') {
            console.log(e.target.value);
        }
        else {
            const unFormattedValue = e.target.value.replace(',', '');
            const decimalFixedValue = Number.parseFloat(unFormattedValue).toFixed(2);
            e.target.value = decimalFixedValue;
            e.target.value = this.getFormattedValueWithoutValue(decimalFixedValue);
        }
    }

    getFormattedValueWithoutValue(formfield: string): string {

        const unformattedValue: string = formfield;
        const cleanedValue = unformattedValue.replace(/[^\d.-]/g, '');

        if (cleanedValue !== '' && !isNaN(+cleanedValue)) {
            const formattedValue = this.currencyPipe.transform(+cleanedValue, 'USD', 'symbol', '1.2-2', 'en-US') || '';
            return formattedValue.replace(/\$/g, '');
        }
        return '';

    }


    getFormattedValueForNoArray(index: number, formfield: string, formArrayName: string): string {
        const bankDetailsArray: any = this.decendentDebtForm as FormGroup;
        const unformattedValueControl = bankDetailsArray.get(`${formfield}`);

        // Check if the control and its value exist
        if (unformattedValueControl && unformattedValueControl.value !== null && unformattedValueControl.value !== undefined) {
            const unformattedValue: any = unformattedValueControl.value;

            // Clean the value by removing non-numeric characters
            const cleanedValue = unformattedValue.toString().replace(/[^\d.-]/g, '');

            // Check if the cleaned value is not empty and is a valid number
            if (cleanedValue !== '' && !isNaN(+cleanedValue)) {
                // Use group option to include a comma separator for thousands
                const formattedValue = this.currencyPipe.transform(+cleanedValue, 'USD', 'symbol', '1.0-2', 'en-US') || '';
                const decimalValue = Number.parseFloat(unformattedValue).toFixed(2);
                unformattedValueControl.setValue(decimalValue);
                // Remove the dollar sign
                return formattedValue.replace(/\$/g, '');
            }
        }

        // Handle the case where the cleaned value is empty or not a valid number
        return '';
    }




    formattedValue: any;

    getFormattedValue(index: number, formfield: string, formArrayName: string): string {
        const bankDetailsArray: any = this.decendentDebtForm.get(`${formArrayName}`) as FormArray;
        const unformattedValue: string = bankDetailsArray.controls[index].get(`${formfield}`).value;

        // Clean the value by removing non-numeric characters
        const cleanedValue = unformattedValue.replace(/[^\d.-]/g, '');

        // Check if the cleaned value is not empty and is a valid number
        if (cleanedValue !== '' && !isNaN(+cleanedValue)) {
            // Use group option to include a comma separator for thousands
            const formattedValue = this.currencyPipe.transform(+cleanedValue, 'USD', 'symbol', '1.2-2', 'en-US') || '';
            const decimalValue = Number.parseFloat(unformattedValue).toFixed(2);
            //const value = Number.parseFloat(formattedValue).toFixed(2);
            //bankDetailsArray.controls[index].get(`${formfield}`).setValue(value);
            // Remove the dollar sign
            bankDetailsArray.controls[index].get(`${formfield}`).setValue(decimalValue);
            return formattedValue.replace(/\$/g, '');
        }

        // Handle the case where the cleaned value is empty or not a valid number
        return '';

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

    clickOnYes(key: string) {
        const controls = this.decendentDebtForm.controls[`${key}`];
        this.decendentDebtForm.controls[`${key}`].addValidators(Validators.required);
    }
    clickOnNo(key: string) {

        this.decendentDebtForm.controls[`${key}`].setValue("");
        this.decendentDebtForm.controls[`${key}`].clearValidators();
        this.decendentDebtForm.controls[`${key}`].updateValueAndValidity();
        const controls = this.decendentDebtForm.controls[`${key}`];
    }
    onClickNoForTax() {
        this.decendentDebtForm.controls['owesIRSBackTaxAmount'].setValue("");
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

    onCountySelect(value: any, spouseDetails: any, index: number): void {
        this.unpaidMortagesForm.controls[index].get('county')?.patchValue(value);
        spouseDetails.county = value;
    }

    onCountySelectUnPaid(value: any, spouseDetails: any, index: number): void {

        this.unpaidPropertyForm.controls[index].get('county')?.patchValue(value);
        spouseDetails.county = value;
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

    removeTaxes() {
        const vehicalDetailsArray = this.decendentDebtForm.get('irsBackTaxes') as FormArray;

        if (vehicalDetailsArray.length > 0) {
            // If 'No' is selected, clear the vehicalDetails FormArray
            vehicalDetailsArray.clear();
        }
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