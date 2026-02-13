import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from 'src/app/services/toaster.service';
import { SearchableDropdownComponent } from 'libs/survey/src/lib/searchable-dropdown/searchable-dropdown.component';
import { STATES } from '../guard.constant';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  selector: 'guard-source-income',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SearchableDropdownComponent, MatDatepickerModule, MatFormFieldModule, MatInputModule, MatNativeDateModule],
  templateUrl: './guard-source-income.component.html',
  styleUrls: ['./guard-source-income.component.scss'],
})
export class GuardSourceIncomeComponent {
  @Output() backEvent = new EventEmitter<string>();
  states = STATES;
  sourceIncomeForm: FormGroup; // Renamed from benefitsForm
  benefitTypes = [
    { value: 'social-security', display: 'Social Security' },
    { value: 'pers', display: 'PERS' },
    { value: 'va-benefits', display: 'VA Benefits' },
    { value: 'railroad-retirement', display: 'Railroad Retirement' },
    { value: 'employee-pension', display: 'Employee Pension' },
    { value: 'insurance-benefits', display: 'Insurance Benefits' },
    { value: 'aid-to-dependent-children', display: 'Aid to Dependent Children (ADC)' },
    { value: 'food-stamps', display: 'Food Stamps (SNAP)' },
    { value: 'other-benefits', display: 'Other Benefits' },
  ];
  isSubmitted = false;

  constructor(
    private toaster: ToastService
  ) {
    this.sourceIncomeForm = new FormGroup({
      isReceivingBenefits: new FormControl(null),
      benefits: new FormArray([]),
      hasInterestInEstateOrTrust: new FormControl(null),
      estateTrustDetails: new FormControl(null),
      isSpecialNeedsTrustBeneficiary: new FormControl(null),
      isWardBeneficiaryOfTrust: new FormControl(null),
      hasCashBenefits: new FormControl(null),
      cashBenefitAmount: new FormControl(null),
      hasFinancialAccounts: new FormControl(null),
      financialAccountDetails: new FormControl(null),
      hasSecurities: new FormControl(null), // New FormControl for "Benefits: Securities"
      securities: new FormArray([]), // New FormArray for securities details
      hasRentalIncome: new FormControl(null), // New FormControl for "Benefits: Rental Income"
      rentalIncomeDetails: new FormArray([]), // New FormArray for rental income details
      hasRealEstateInterest: new FormControl(null), // New FormControl for "Benefits: Interest in Real Estate"
      realEstateInterestDetails: new FormControl(null), // New FormGroup for real estate interest details
      hasOtherIncomeSource: new FormControl(null), // New FormControl for "Benefits: Income from Any Other Source"
      otherIncomeSourceDescription: new FormControl(null), // New FormControl for the description
      hasOtherAssets: new FormControl(null), // New FormControl for "Benefits: Other Assets"
      otherAssetsDescription: new FormControl(null), // New FormControl for the description
      hasMotorVehicles: new FormControl(null), // New FormControl for "Motor Vehicles"
      motorVehicles: new FormArray([]), // New FormArray for motor vehicle details
      hasRealProperty: new FormControl(null), // New FormControl for "Real Property"
      realPropertyDetails: new FormControl(null), // Initialize as null
      hasMortgage: new FormControl(null), // New FormControl for "Is there a mortgage?"
      mortgageDetails: new FormArray([]), // New FormArray for mortgage details
      hasBankAccounts: new FormControl(null), // New FormControl for "Bank Accounts"
      bankAccounts: new FormArray([]), // New FormArray for bank account details
      hasRetirement: new FormControl(null), // New FormControl for "16. Retirement"
      retirementAccounts: new FormArray([]), // New FormArray for retirement account details
      hasBusiness: new FormControl(null), // New FormControl for "16. Retirement"
      businessDetails: new FormArray([]), // New FormArray for retirement account details
      hasInvestments: new FormControl(null), // New FormControl for "16. Retirement"
      investmentDetails: new FormArray([]), // New FormArray for retirement account details
      hasLifeInsurance: new FormControl(null),
      lifeInsuranceDetails: new FormArray([]),
      hasMiscellaneousProperty: new FormControl(null),
      miscellaneousPropertyDetails: new FormArray([]),
      hasEstatesAndTrusts: new FormControl(null),
      estatesAndTrustsDetails: new FormControl(null),
      hasExecutorAddress: new FormControl(null),
      executorAddresses: new FormArray([]),
      hasOtherAssetsAndProperty: new FormControl(null),
      otherAssetsAndPropertyDetails: new FormArray([])
    });
  }

  get benefits() {
    return this.sourceIncomeForm.get('benefits') as FormArray;
  }

  get securities() {
    return this.sourceIncomeForm.get('securities') as FormArray;
  }

  get rentalIncomeDetails() {
    return this.sourceIncomeForm.get('rentalIncomeDetails') as FormArray;
  }

  get motorVehicles() {
    return this.sourceIncomeForm.get('motorVehicles') as FormArray;
  }

  get mortgageDetails() {
    return this.sourceIncomeForm.get('mortgageDetails') as FormArray;
  }

  get bankAccounts() {
    return this.sourceIncomeForm.get('bankAccounts') as FormArray;
  }

  get retirementAccounts() {
    return this.sourceIncomeForm.get('retirementAccounts') as FormArray;
  }

  get businessDetails() {
    return this.sourceIncomeForm.get('businessDetails') as FormArray;
  }

  get investmentDetails(): FormArray {
    return this.sourceIncomeForm.get('investmentDetails') as FormArray;
  }

  get lifeInsuranceDetails(): FormArray {
    return this.sourceIncomeForm.get('lifeInsuranceDetails') as FormArray;
  }

  get miscellaneousPropertyDetails(): FormArray {
    return this.sourceIncomeForm.get('miscellaneousPropertyDetails') as FormArray;
  }

  get executorAddresses(): FormArray {
    return this.sourceIncomeForm.get('executorAddresses') as FormArray;
  }

  get otherAssetsAndPropertyDetails(): FormArray {
    return this.sourceIncomeForm.get('otherAssetsAndPropertyDetails') as FormArray;
  }

  createBenefitGroup() {
    return new FormGroup({
      benefitType: new FormControl('', Validators.required),
      nameOrLocation: new FormControl('', Validators.required),
      amountPerMonth: new FormControl('', Validators.required),
    });
  }

  createSecurityGroup() {
    return new FormGroup({
      issuerName: new FormControl('', Validators.required),
      amount: new FormControl('', Validators.required),
    });
  }

  createRentalIncomeGroup() {
    return new FormGroup({
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', [Validators.required, Validators.maxLength(5)]),
      postalAddress: new FormControl('', Validators.required),
      addressType: new FormControl('', Validators.required),
      amount: new FormControl('', Validators.required),
    });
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

  createMortgageGroup() {
    return new FormGroup({
      balance: new FormControl('', Validators.required),
    });
  }

  createBankAccountGroup() {
    return new FormGroup({
      bankName: new FormControl('', Validators.required),
      accountBalance: new FormControl('', Validators.required),
      hasCoOwnerOrTOD: new FormControl(null, Validators.required),
    });
  }

  createRetirementAccountGroup() {
    return new FormGroup({
      paidToBeneficiary: new FormControl('', Validators.required),
      accountName: new FormControl('', Validators.required),
      currentValue: new FormControl('', Validators.required),
    });
  }

  createBusinessGroup() {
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

  createInvestmentGroup() {
    return new FormGroup({
      investmentName: new FormControl('', Validators.required),
      currentValue: new FormControl('', Validators.required),
      coOwnerOrTOD: new FormControl('', Validators.required)
    });
  }

  createLifeInsuranceGroup() {  
    return new FormGroup({
      policyName: new FormControl('', Validators.required),
      currentValue: new FormControl('', Validators.required),
      beneficiaries: new FormControl('', Validators.required)
    });
  }
  createMiscellaneousPropertyGroup() {  
    return new FormGroup({
      description: new FormControl('', Validators.required),
      numberOfItems: new FormControl('', Validators.required),
      totalEstimatedValue: new FormControl('', Validators.required),
      writtenAppraisal: new FormControl('')
    });
  }
  createExecutorAddressGroup() {  
    return new FormGroup({
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', Validators.required),
      postalOffice: new FormControl('', Validators.required),
      addressType: new FormControl('', Validators.required),
    });
  }

  createOtherAssetsPropertyGroup() {  
    return new FormGroup({
      amountOwed: new FormControl('', Validators.required),
      debtorName: new FormControl('', Validators.required),
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', Validators.required),
      postalOffice: new FormControl('', Validators.required),
      addressType: new FormControl('', Validators.required),
    });
  }

  addBenefit() {
    this.benefits.push(this.createBenefitGroup());
  }

  addSecurity() {
    this.securities.push(this.createSecurityGroup());
  }

  addRentalIncome() {
    this.rentalIncomeDetails.push(this.createRentalIncomeGroup());
  }

  addMotorVehicle() {
    this.motorVehicles.push(this.createMotorVehicleGroup());
  }

  addMortgage() {
    this.mortgageDetails.push(this.createMortgageGroup());
  }

  addBankAccount() {
    this.bankAccounts.push(this.createBankAccountGroup());
  }

  addRetirementAccount() {
    this.retirementAccounts.push(this.createRetirementAccountGroup());
  }

  addBusiness() {
    this.businessDetails.push(this.createBusinessGroup());
  }

  addInvestment(): void {
    this.investmentDetails.push(this.createInvestmentGroup());
  }

  addLifeInsurance(): void {
    this.lifeInsuranceDetails.push(this.createLifeInsuranceGroup());
  }

  addMiscellaneousProperty(): void {
    this.miscellaneousPropertyDetails.push(this.createMiscellaneousPropertyGroup());
  }

  addExecutorAddress(): void {
    this.executorAddresses.push(this.createExecutorAddressGroup());
  }

  addOtherAssetAndProperty(): void {
    this.otherAssetsAndPropertyDetails.push(this.createOtherAssetsPropertyGroup());
  }

  removeBenefit(index: number) {
    this.benefits.removeAt(index);
  }

  removeSecurity(index: number) {
    this.securities.removeAt(index);
  }

  removeRentalIncome(index: number) {
    this.rentalIncomeDetails.removeAt(index);
  }

  removeMotorVehicle(index: number) {
    this.motorVehicles.removeAt(index);
  }

  removeMortgage(index: number) {
    this.mortgageDetails.removeAt(index);
  }

  removeBankAccount(index: number) {
    this.bankAccounts.removeAt(index);
  }

  removeRetirementAccount(index: number) {
    this.retirementAccounts.removeAt(index);
  }
  removeBusiness(index: number) {
    this.businessDetails.removeAt(index);
  }

  removeInvestment(index: number): void {
    this.investmentDetails.removeAt(index);
  }

  removeLifeInsurance(index: number): void {
    this.lifeInsuranceDetails.removeAt(index);
  }

  removeMiscellaneousProperty(index: number): void {
    this.miscellaneousPropertyDetails.removeAt(index);
  }

  removeExecutorAddress(index: number): void {
    this.executorAddresses.removeAt(index);
  }

  removeOtherAssetAndProperty(index: number): void {
    this.otherAssetsAndPropertyDetails.removeAt(index);
  }

  onReceivingBenefitsChange(value: boolean) {
    if (value) {
      if (this.benefits.length === 0) {
        this.addBenefit();
      }
    } else {
      this.benefits.clear();
    }
  }

  onEstateOrTrustChange(value: boolean): void {
    if (value) {
      this.sourceIncomeForm.setControl(
        'estateTrustDetails',
        new FormGroup({
          decedentOrTrustee: new FormControl(null),
          decedentName: new FormControl(null, Validators.required),
          courtCaseNumber: new FormControl(null, Validators.required),
          courtName: new FormControl(null, Validators.required),
          streetAddress: new FormControl(null, Validators.required),
          state: new FormControl('OH', Validators.required),
          city: new FormControl(null, Validators.required),
          zipCode: new FormControl(null, Validators.required),
          postalOffice: new FormControl(null, Validators.required),
        })
      );
    } else {
      this.sourceIncomeForm.setControl('estateTrustDetails', new FormControl(null));
    }
  }

  onCashBenefitsChange(value: boolean): void {
    if (value) {
      this.sourceIncomeForm.get('cashBenefitAmount')?.setValidators(Validators.required);
    } else {
      this.sourceIncomeForm.get('cashBenefitAmount')?.clearValidators();
      this.sourceIncomeForm.get('cashBenefitAmount')?.reset();
    }
    this.sourceIncomeForm.get('cashBenefitAmount')?.updateValueAndValidity();
  }

  onFinancialAccountsChange(value: boolean): void {
    if (value) {
      this.sourceIncomeForm.setControl(
        'financialAccountDetails',
        new FormGroup({
          institution: new FormControl(null, Validators.required),
          accountType: new FormControl(null, Validators.required),
          currentBalance: new FormControl(null, Validators.required),
          streetAddress: new FormControl(null, Validators.required),
          city: new FormControl(null, Validators.required),
          state: new FormControl('OH', Validators.required),
          zipCode: new FormControl(null, Validators.required),
        })
      );
    } else {
      this.sourceIncomeForm.setControl('financialAccountDetails', new FormControl(null)); // Set to null explicitly
    }
  }

  onSecuritiesChange(value: boolean): void {
    if (value) {
      if (this.securities.length === 0) {
        this.addSecurity();
      }
    } else {
      this.securities.clear();
    }
  }

  onRentalIncomeChange(value: boolean): void {
    if (value) {
      if (this.rentalIncomeDetails.length === 0) {
        this.addRentalIncome();
      }
    } else {
      this.rentalIncomeDetails.clear();
    }
  }

  onRealEstateInterestChange(value: boolean): void {
    if (value) {
      this.sourceIncomeForm.setControl(
        'realEstateInterestDetails',
        new FormGroup({
          streetAddress: new FormControl('', Validators.required),
          state: new FormControl('OH', Validators.required),
          city: new FormControl('', Validators.required),
          zipCode: new FormControl('', [Validators.required, Validators.maxLength(5)]),
          postalAddress: new FormControl('', Validators.required),
          addressType: new FormControl('', Validators.required),
        })
      );
    } else {
      this.sourceIncomeForm.setControl('realEstateInterestDetails', new FormControl(null)); // Reset to empty group
    }
  }

  onOtherIncomeSourceChange(value: boolean): void {
    if (value) {
      this.sourceIncomeForm.get('otherIncomeSourceDescription')?.setValidators(Validators.required);
    } else {
      this.sourceIncomeForm.get('otherIncomeSourceDescription')?.clearValidators();
      this.sourceIncomeForm.get('otherIncomeSourceDescription')?.reset();
    }
    this.sourceIncomeForm.get('otherIncomeSourceDescription')?.updateValueAndValidity();
  }

  onOtherAssetsChange(value: boolean): void {
    if (value) {
      this.sourceIncomeForm.get('otherAssetsDescription')?.setValidators(Validators.required);
    } else {
      this.sourceIncomeForm.get('otherAssetsDescription')?.clearValidators();
      this.sourceIncomeForm.get('otherAssetsDescription')?.reset();
    }
    this.sourceIncomeForm.get('otherAssetsDescription')?.updateValueAndValidity();
  }

  onMotorVehiclesChange(value: boolean): void {
    if (value) {
      if (this.motorVehicles.length === 0) {
        this.addMotorVehicle();
      }
    } else {
      this.motorVehicles.clear();
    }
  }

  onRealPropertyChange(value: boolean): void {
    if (value) {
      this.sourceIncomeForm.setControl(
        'realPropertyDetails',
        new FormGroup({
          streetAddress: new FormControl('', Validators.required),
          state: new FormControl('OH', Validators.required),
          city: new FormControl('', Validators.required),
          zipCode: new FormControl('', [Validators.required, Validators.maxLength(5)]),
          typeOfDeed: new FormControl('', Validators.required),
          propertyDescription: new FormControl('', Validators.required),
          amount: new FormControl('', Validators.required),
        })
      );
    } else {
      this.sourceIncomeForm.setControl('realPropertyDetails', new FormControl(null)); // Reset to null
    }
  }

  onMortgageChange(value: boolean): void {
    if (value) {
      if (this.mortgageDetails.length === 0) {
        this.addMortgage();
      }
    } else {
      this.mortgageDetails.clear();
    }
  }

  onBankAccountsChange(value: boolean): void {
    if (value) {
      if (this.bankAccounts.length === 0) {
        this.addBankAccount();
      }
    } else {
      this.bankAccounts.clear();
    }
  }

  onRetirementChange(value: boolean): void {
    if (value) {
      if (this.retirementAccounts.length === 0) {
        this.addRetirementAccount();
      }
    } else {
      this.retirementAccounts.clear();
    }
  }

  onBusinessChange( value: boolean): void {
    if (value) {
      if (this.businessDetails.length === 0) {
        this.addBusiness();
      }
    } else {
      this.businessDetails.clear();
    }
  }

  onInvestmentsChange(value: boolean): void {
    if (value) {
      if (this.investmentDetails.length === 0) {
        this.addInvestment();
      }
    } else {
      this.investmentDetails.clear();
    }
  }

  onLifeInsuranceChange(value: boolean): void {
    if (value) {
      if (this.lifeInsuranceDetails.length === 0) {
        this.addLifeInsurance();
      }
    } else {
      this.lifeInsuranceDetails.clear();
    }
  }

  onMiscellaneousPropertyChange(value: boolean): void {
    if (value) {
      if (this.miscellaneousPropertyDetails.length === 0) {
        this.addMiscellaneousProperty();
      }
    } else {
      this.miscellaneousPropertyDetails.clear();
    }
  }

  onEstatesAndTrustsChange(value: boolean): void {
    if (value) {
      this.sourceIncomeForm.setControl(
        'estatesAndTrustsDetails',
        new FormGroup({
          creatorName: new FormControl('', Validators.required),
          executorName: new FormControl('', Validators.required),
          courtName: new FormControl('', Validators.required),
        })
      );
    } else {
      this.sourceIncomeForm.setControl('estatesAndTrustsDetails', new FormControl(null)); // Reset to null
    }
  }

  onExecutorAddressChange(value: boolean): void {
    if (value) {
      if (this.executorAddresses.length === 0) {
        this.addExecutorAddress();
      }
    } else {
      this.executorAddresses.clear();
    }
  }

  onOtherAssetsAndPropertyChange(value: boolean): void {
    if (value) {
      if (this.otherAssetsAndPropertyDetails.length === 0) {
        this.addOtherAssetAndProperty();
      }
    } else {
      this.otherAssetsAndPropertyDetails.clear();
    }
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const key = event.key;
    if (!/^\d$/.test(key) && key !== 'Backspace' && key !== 'Tab' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
      event.preventDefault();
    }
  }

  allowNumbersWithDecimals(event: KeyboardEvent) {
    const key = event.key;
    if (!/^\d$/.test(key) && key !== '.' && key !== 'Backspace' && key !== 'Tab' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
      event.preventDefault();
    }
  }

  formatAmount(field: string, index?: number) {
    let control;
    if (field === 'amountPerMonth' && index !== undefined) {
      control = this.benefits.at(index).get(field);
    } else if(field === 'amount' && index !== undefined) {
      control = this.securities.at(index).get(field);
    } else if(field === 'nonRentalAmount' && index !== undefined) {
      control = this.rentalIncomeDetails.at(index).get('amount');
    } else if(field === 'mileage' && index !== undefined) {
      control = this.motorVehicles.at(index).get(field);
    } else if(field === 'length' && index !== undefined) {
      control = this.motorVehicles.at(index).get(field);
    } else if(field === 'value' && index !== undefined) {
      control = this.motorVehicles.at(index).get(field);
    } else if(field === 'fromMortage' && index !== undefined) {
      control = this.mortgageDetails.at(index).get('balance');
    } else if(field === 'fromBankAccounts' && index !== undefined) {
      control = this.bankAccounts.at(index).get('accountBalance');
    } else if(field === 'fromRetirement' && index !== undefined) {
      control = this.retirementAccounts.at(index).get('currentValue');
    } else if(field === 'fromInvestment' && index !== undefined) {
      control = this.investmentDetails.at(index).get('currentValue');
    } else if(field === 'fromLifeInsurance' && index !== undefined) {
      control = this.lifeInsuranceDetails.at(index).get('currentValue');
    } else if(field === 'fromMiscellaneousProperty' && index !== undefined) {
      control = this.miscellaneousPropertyDetails.at(index).get('totalEstimatedValue');
    } else if(field === 'fromOtherAssetAndProperty' && index !== undefined) {
      control = this.otherAssetsAndPropertyDetails.at(index).get('amountOwed');
    } else {
      control = this.sourceIncomeForm.get(field);
    }

    if (control && control.value) {
      const value = parseFloat(control.value.replace(/,/g, ''));
      if (!isNaN(value)) {
        control.setValue(value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      }
    }
  }

  onSubmit() {
    this.isSubmitted = true;
    if (this.sourceIncomeForm.valid) {
      this.toaster.success('Survey saved successfully', 'Success');
      this.isSubmitted = false;
    } else {
      this.toaster.error('Please fill out all required fields before submitting. Thank you!', 'Error');
    }
  }

  onBack() {
    this.backEvent.emit('fromSourceOfIncome');
  }
}