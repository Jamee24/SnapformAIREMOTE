import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SearchableDropdownComponent } from 'libs/survey/src/lib/searchable-dropdown/searchable-dropdown.component';
import { STATES } from '../../guard.constant';
import { ToastService } from 'src/app/services/toaster.service';
import { GuardSurveyFormService } from '../../services/guard-survey-form.service';
import { NumberFormatDirective } from '../../directives/number-format.directive';

@Component({
    selector: 'app-guard-additional-assets',
    templateUrl: './guard-additional-assets.component.html',
    styleUrls: ['./guard-additional-assets.component.scss'],
    standalone: true,
    imports: [NumberFormatDirective,
        CommonModule, ReactiveFormsModule, SearchableDropdownComponent,
        MatDatepickerModule, MatFormFieldModule, MatInputModule,
        MatNativeDateModule
    ],
})
export class GuardAdditionalAssetsComponent implements OnInit {
    @Output() backEvent = new EventEmitter<string>();
    states = STATES;
    // Form
    isSubmitted = false;
    additionalAssestsForm!: FormGroup;
    constructor(
        private toaster: ToastService,
        public formHelper: GuardSurveyFormService
    ) { }
    ngOnInit(): void {
        this.initializeForm();
    }
    //   =====================================
    //   Form Functons controls and submission
    //   =====================================
    private initializeForm(): void {
        this.additionalAssestsForm = new FormGroup({
            hasMotorVehicles: new FormControl(null),
            motorVehicles: new FormArray([]),

            hasRealProperty: new FormControl(null),
            realPropertyDetails: new FormArray([]),

            hasBankAccounts: new FormControl(null),
            bankAccounts: new FormArray([]),

            hasUnCashedChecks: new FormControl(null),
            unCashedChecks: new FormArray([]),

            hasBusiness: new FormControl(null),
            businessDetails: new FormArray([]),

            hasInvestments: new FormControl(null),
            investmentDetails: new FormArray([]),

            hasLifeInsurance: new FormControl(null),
            lifeInsuranceDetails: new FormArray([]),

            hasOtherAssetsAndProperty: new FormControl(null),
            otherAssetsAndPropertyDetails: new FormArray([]),

            hasMoreMoneyAwardJudgment: new FormControl(null),
            MoreMoneyAwardJudgment: new FormArray([])
        });
    }
    // Other's
    get motorVehicles() {
        return this.additionalAssestsForm.get('motorVehicles') as FormArray;
    }
    get realPropertyDetails() {
        return this.additionalAssestsForm.get('realPropertyDetails') as FormArray;
    }
    get bankAccounts() {
        return this.additionalAssestsForm.get('bankAccounts') as FormArray;
    }
    get unCashedChecks() {
        return this.additionalAssestsForm.get('unCashedChecks') as FormArray;
    }
    get businessDetails() {
        return this.additionalAssestsForm.get('businessDetails') as FormArray;
    }
    get investmentDetails(): FormArray {
        return this.additionalAssestsForm.get('investmentDetails') as FormArray;
    }
    get lifeInsuranceDetails(): FormArray {
        return this.additionalAssestsForm.get('lifeInsuranceDetails') as FormArray;
    }
    get otherAssetsAndPropertyDetails(): FormArray {
        return this.additionalAssestsForm.get('otherAssetsAndPropertyDetails') as FormArray;
    }
    get MoreMoneyAwardJudgment(): FormArray {
        return this.additionalAssestsForm.get('MoreMoneyAwardJudgment') as FormArray;
    }
    // ======================
    // Form Controls Helpers
    // ======================
    onMotorVehiclesChange(value: boolean): void {
        if (value) {
            if (this.motorVehicles.length === 0) {
                this.addMotorVehicle();
            }
        } else {
            this.motorVehicles.clear();
        }
    }
    addMotorVehicle() {
        this.motorVehicles.push(this.createMotorVehicleGroup());
    }
    removeMotorVehicle(index: number) {
        this.motorVehicles.removeAt(index);
    }
    createMotorVehicleGroup() {
        return new FormGroup({
            type: new FormControl('', Validators.required),
            year: new FormControl('', Validators.required),
            make: new FormControl('', Validators.required),
            model: new FormControl(''),
            mileage: new FormControl(''),
            bodyType: new FormControl(''), // Added Body Type field
            length: new FormControl(''),
            serialNumber: new FormControl(''),
            titleNumber: new FormControl(''),
            condition: new FormControl(''),
            color: new FormControl(''),
            value: new FormControl(''),
            appraised: new FormControl(false),
        });
    }
    // 02
    onRealPropertyChange(value: boolean): void {
        if (value) {
            if (this.realPropertyDetails.length === 0) {
                this.addRealProeprty();
            }
        } else {
            this.realPropertyDetails.clear();
        }
    }
    addRealProeprty() {
        this.realPropertyDetails.push(this.createRealPropertyAddressGroup());
    }
    removeRealProperty(index: number) {
        this.realPropertyDetails.removeAt(index);
    }
    createRealPropertyAddressGroup() {
        return new FormGroup({
            streetAddress: new FormControl('', Validators.required),
            state: new FormControl('OH', Validators.required),
            city: new FormControl('', Validators.required),
            zipCode: new FormControl('', Validators.required),
            postalOffice: new FormControl('', Validators.required),
            addressType: new FormControl('', Validators.required),
        });
    }
    // 03 bank accounts
    onBankAccountsChange(value: boolean): void {
        if (value) {
            if (this.bankAccounts.length === 0) {
                this.addBankAccount();
            }
        } else {
            this.bankAccounts.clear();
        }
    }
    addBankAccount() {
        this.bankAccounts.push(this.createRealPropertyAddressGroup());
    }
    removeBankAccount(index: number) {
        this.bankAccounts.removeAt(index);
    }
    createBankAccountsAddressGroup() {
        return new FormGroup({
            bankName: new FormControl('', Validators.required),
            accountNumber: new FormControl('', Validators.required),
            accountBalance: new FormControl('', Validators.required),
        });
    }
    // 04 unCashedChecks
    onUnCashedChecksChange(value: boolean): void {
        if (value) {
            if (this.unCashedChecks.length === 0) {
                this.addUnCashedCheck();
            }
        } else {
            this.unCashedChecks.clear();
        }
    }
    addUnCashedCheck() {
        this.unCashedChecks.push(this.createUnCashedChecksGroup());
    }
    removeUnCashedChecks(index: number) {
        this.unCashedChecks.removeAt(index);
    }
    createUnCashedChecksGroup() {
        return new FormGroup({
            PayerName: new FormControl('', Validators.required),
            PayerAmount: new FormControl('', Validators.required),
        });
    }
    // 05 business
    onBusinessDetailsChange(value: boolean): void {
        if (value) {
            if (this.businessDetails.length === 0) {
                this.addBusinessDetail();
            }
        } else {
            this.businessDetails.clear();
        }
    }
    addBusinessDetail(): void {
        this.businessDetails.push(this.createBusinessDetailGroup());
    }
    removeBusinessDetail(index: number): void {
        this.businessDetails.removeAt(index);
    }
    createBusinessDetailGroup(): FormGroup {
        return new FormGroup({
            businessName: new FormControl('', Validators.required),
            coOwnerName: new FormControl(''),
            streetAddress: new FormControl('', Validators.required),
            state: new FormControl('OH', Validators.required),
            city: new FormControl('', Validators.required),
            zipCode: new FormControl('', Validators.required),
            postalOffice: new FormControl('', Validators.required),
            propertyType: new FormControl('', Validators.required),
        });
    }
    // 06 - Investment Details
    onInvestmentDetailsChange(value: boolean): void {
        if (value) {
            if (this.investmentDetails.length === 0) {
                this.addInvestmentDetail();
            }
        } else {
            this.investmentDetails.clear();
        }
    }
    addInvestmentDetail(): void {
        this.investmentDetails.push(this.createInvestmentDetailGroup());
    }
    removeInvestmentDetail(index: number): void {
        this.investmentDetails.removeAt(index);
    }
    createInvestmentDetailGroup(): FormGroup {
        return new FormGroup({
            investmentName: new FormControl('', Validators.required),
            investmentAccountNumber: new FormControl('', Validators.required),
            investmentCurrentValue: new FormControl(''),
            investmentNumberOfStock: new FormControl(''),
            investmentValueAtTime: new FormControl(''),
            investmentPerUnit: new FormControl(''),
        });
    }
    // 07 - Life Insurance Details
    onLifeInsuranceDetailsChange(value: boolean): void {
        if (value) {
            if (this.lifeInsuranceDetails.length === 0) {
                this.addLifeInsuranceDetail();
            }
        } else {
            this.lifeInsuranceDetails.clear();
        }
    }
    addLifeInsuranceDetail(): void {
        this.lifeInsuranceDetails.push(this.createLifeInsuranceDetailGroup());
    }
    removeLifeInsuranceDetail(index: number): void {
        this.lifeInsuranceDetails.removeAt(index);
    }
    createLifeInsuranceDetailGroup(): FormGroup {
        return new FormGroup({
            policyName: new FormControl('', Validators.required),
            currentValue: new FormControl('', Validators.required),
            beneficiaries: new FormControl('', Validators.required)
        });
    }
    // 08 - Other Assets and Property Details
    onOtherAssetsAndPropertyChange(value: boolean): void {
        if (value) {
            if (this.otherAssetsAndPropertyDetails.length === 0) {
                this.addOtherAssetsAndProperty();
            }
        } else {
            this.otherAssetsAndPropertyDetails.clear();
        }
    }
    addOtherAssetsAndProperty(): void {
        this.otherAssetsAndPropertyDetails.push(this.createOtherAssetsAndPropertyGroup());
    }
    removeOtherAssetsAndProperty(index: number): void {
        this.otherAssetsAndPropertyDetails.removeAt(index);
    }
    createOtherAssetsAndPropertyGroup(): FormGroup {
        return new FormGroup({
            otherAssetsDescription: new FormControl('', Validators.required),
            otherAssetsValue: new FormControl('', Validators.required),
        });
    }
    // 09 - More Money Award Judgment
    onMoreMoneyAwardJudgmentChange(value: boolean): void {
        if (value) {
            if (this.MoreMoneyAwardJudgment.length === 0) {
                this.addMoreMoneyAwardJudgment();
            }
        } else {
            this.MoreMoneyAwardJudgment.clear();
        }
    }
    addMoreMoneyAwardJudgment(): void {
        this.MoreMoneyAwardJudgment.push(this.createMoreMoneyAwardJudgmentGroup());
    }
    removeMoreMoneyAwardJudgment(index: number): void {
        this.MoreMoneyAwardJudgment.removeAt(index);
    }
    createMoreMoneyAwardJudgmentGroup(): FormGroup {
        return new FormGroup({
            awardExpectedDate: new FormControl(''),
            awardExpectedName: new FormControl(''),
            awardExpectedAmount: new FormControl(''),
        });
    }
    // ===================
    // Form Submission
    // ===================
    onSubmit() {
        this.isSubmitted = true;
        if (this.additionalAssestsForm.valid) {
            this.toaster.success('Survey saved successfully', 'Success');
            this.isSubmitted = false;
        } else {
            this.toaster.error('Please fill out all required fields before submitting. Thank you!', 'Error');
        }
    }
    onBack() {
        this.backEvent.emit('fromSourceOfIncome');
    }
    // ========================
    // not in use
    // ========================
    formatAmount(field: string, index?: number) {
        let control;

        if (field === 'mileage' && index !== undefined) {
            control = this.motorVehicles.at(index).get(field);
        } else if (field === 'length' && index !== undefined) {
            control = this.motorVehicles.at(index).get(field);
        } else if (field === 'value' && index !== undefined) {
            control = this.motorVehicles.at(index).get(field);
        }


        // if (field === 'amountPerMonth' && index !== undefined) {
        //     control = this.benefits.at(index).get(field);
        // } else if (field === 'amount' && index !== undefined) {
        //     control = this.securities.at(index).get(field);
        // } else if (field === 'nonRentalAmount' && index !== undefined) {
        //     control = this.rentalIncomeDetails.at(index).get('amount');
        // } else if (field === 'mileage' && index !== undefined) {
        //     control = this.motorVehicles.at(index).get(field);
        // } else if (field === 'length' && index !== undefined) {
        //     control = this.motorVehicles.at(index).get(field);
        // } else if (field === 'value' && index !== undefined) {
        //     control = this.motorVehicles.at(index).get(field);
        // } else if (field === 'fromMortage' && index !== undefined) {
        //     control = this.mortgageDetails.at(index).get('balance');
        // } else if (field === 'fromBankAccounts' && index !== undefined) {
        //     control = this.bankAccounts.at(index).get('accountBalance');
        // } else if (field === 'fromRetirement' && index !== undefined) {
        //     control = this.retirementAccounts.at(index).get('currentValue');
        // } else if (field === 'fromInvestment' && index !== undefined) {
        //     control = this.investmentDetails.at(index).get('currentValue');
        // } else if (field === 'fromLifeInsurance' && index !== undefined) {
        //     control = this.lifeInsuranceDetails.at(index).get('currentValue');
        // } else if (field === 'fromMiscellaneousProperty' && index !== undefined) {
        //     control = this.miscellaneousPropertyDetails.at(index).get('totalEstimatedValue');
        // } else if (field === 'fromOtherAssetAndProperty' && index !== undefined) {
        //     control = this.otherAssetsAndPropertyDetails.at(index).get('amountOwed');
        // } else {
        //     control = this.additionalAssestsForm.get(field);
        // }

        if (control && control.value) {
            const value = parseFloat(control.value.replace(/,/g, ''));
            if (!isNaN(value)) {
                control.setValue(value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
            }
        }
    }


}