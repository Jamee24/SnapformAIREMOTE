import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, FormArray, AbstractControl, ValidationErrors, FormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { OPENING_SURVEY_TAB, STATES } from '../guard.constant';
import { SearchableDropdownComponent } from 'libs/survey/src/lib/searchable-dropdown/searchable-dropdown.component';
import { ToastService } from 'src/app/services/toaster.service';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { GUARDIANSHIP_OPENING_SURVEY } from 'libs/survey/src/lib/graphQL/mutation';
import { GuardSurveyService } from '../guard-survey.service';

@Component({
  selector: 'guard-contact-info',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, SearchableDropdownComponent, NgxMaskDirective, MatDatepickerModule, MatFormFieldModule, MatInputModule, MatNativeDateModule],
  providers: [provideNgxMask()],
  templateUrl: './guard-contact-info.component.html',
  styleUrls: ['./guard-contact-info.component.scss'],
})
export class GuardContactInfoComponent {
  @Input() selectedTab = "";
  @Output() backEvent = new EventEmitter<string>();
  maxDate: Date = new Date();
  otherDetailsForm: FormGroup;
  isSubmitted = false;
  states = STATES;
  guardMatterId: any;
  guardMatterData: any;
  surveyData: any;
  readonly OPENING_SURVEY_TAB = OPENING_SURVEY_TAB;
  
  constructor(
    private toaster: ToastService,
    private guardSurveyService: GuardSurveyService
  ) {

    this.otherDetailsForm = new FormGroup({
      contactInfo: new FormGroup({
        prefix: new FormControl(''),
        firstName: new FormControl('', Validators.required),
        middleName: new FormControl(''),
        lastName: new FormControl('', Validators.required),
        dateOfBirth: new FormControl(''),
        company: new FormControl(''),
        relationship: new FormControl(''), // Added relationship field
      }),
      emails: new FormArray([this.createEmailGroup()]),
      guardianshipAddresses: new FormArray([this.createAddressGroup()]),
      phoneNumbers: new FormArray([this.createPhoneNumberGroup()]),
      movedDateAtCurrentAddress: new FormControl(''),
      otherAddresses: new FormControl(null),
      otherGuardianshipAddresses: new FormArray([]),
      ssNumber: new FormControl('', [Validators.maxLength(11)]),
      isMarried: new FormControl(null),
      spouseDetails: new FormGroup({
        spouseName: new FormControl(''),
        marriedDate: new FormControl(''),
        sameAddressAsMatter: new FormControl(false),
        streetAddress1: new FormControl(''),
        state: new FormControl('OH'),
        city: new FormControl(''),
        zipCode: new FormControl('')
      }),
      isCurrentlyEmployed: new FormControl(null),
      employerDetail: new FormGroup({
        employerName: new FormControl(''),
        occupation: new FormControl('')
      }),
      isEmploymentLastFiveYear: new FormControl(null),
      employerDetailLastFiveYear: new FormArray([]),
      isBankDetailAvailable: new FormControl(null),
      bankInfo: new FormGroup({
        accountType: new FormControl('savings'),
        accountNumber: new FormControl('', [Validators.minLength(6), Validators.maxLength(18)])
      }),
      isPotentialWard: new FormControl(null),
      potentialWardDescription: new FormControl('', Validators.maxLength(1024)),
      isFiledBankruptcy: new FormControl(null),
      bankruptcyDescription: new FormControl('', Validators.maxLength(1024)),
      isGarnished: new FormControl(null),
      garnishmentDescription: new FormControl('', Validators.maxLength(1024)),
      isReceivership: new FormControl(null),
      receivershipDescription: new FormControl('', Validators.maxLength(1024)),
      isConvictedOfFelony: new FormControl(null),
      convictedDescription: new FormControl('', Validators.maxLength(1024)),
      anyIncompotentPending: new FormControl(null),
      incompotentPendingDescription: new FormControl('', Validators.maxLength(1024)),
    });
    this.guardMatterId = localStorage.getItem('guardMatterId');
  }

  ngOnInit() {
    this.guardSurveyService.surveyDataSubject.subscribe((surveyData) => {
      this.surveyData = surveyData;
    })
    this.guardSurveyService.guardMatterByIdData$.subscribe((data) => {
      if (data) {
        this.guardMatterData = data;
        this.guardSurveyService.surveyData$.subscribe((data) => {
          if (data) {
            this.updateOtherDetailsForm(data);
          }
        });
      } else {
        this.toaster.error('Something went wrong', 'Error');
      }
    });
  }

  updateOtherDetailsForm(data: any): void {
    this.otherDetailsForm.patchValue({
      contactInfo: {
        prefix: data?.guardianshipContact?.contactInfo?.prefix || '',
        firstName: data?.guardianshipContact?.contactInfo?.firstName ? data?.guardianshipContact?.contactInfo?.firstName : this.guardMatterData?.client?.firstName || '',
        middleName: data?.guardianshipContact?.contactInfo?.middleName ? data?.guardianshipContact?.contactInfo?.middleName : this.guardMatterData?.client?.middletName || '',
        lastName: data?.guardianshipContact?.contactInfo?.lastName ? data?.guardianshipContact?.contactInfo?.lastName : this.guardMatterData?.client?.lastName || '',
        dateOfBirth: data?.guardianshipContact?.contactInfo?.dateOfBirth || '',
        company: data?.guardianshipContact?.contactInfo?.company || '',
        relationship: data?.guardianshipContact?.contactInfo?.relationship || '', // Added relationship field
      },
      movedDateAtCurrentAddress: data?.guardianshipContact?.movedDateAtCurrentAddress || '',
      otherAddresses: data?.guardianshipContact?.otherAddresses !== undefined ? data.guardianshipContact.otherAddresses : null,
      ssNumber: data?.guardianshipContact?.ssNumber || '',
      isMarried: data?.guardianshipContact?.isMarried !== undefined ? data.guardianshipContact.isMarried : null,
      isCurrentlyEmployed: data?.guardianshipContact?.isCurrentlyEmployed !== undefined ? data.guardianshipContact.isCurrentlyEmployed : null,
      isEmploymentLastFiveYear: data?.guardianshipContact?.isEmploymentLastFiveYear !== undefined ? data.guardianshipContact.isEmploymentLastFiveYear : null,
      isBankDetailAvailable: data?.guardianshipContact?.isBankDetailAvailable !== undefined ? data.guardianshipContact.isBankDetailAvailable : null,
      isPotentialWard: data?.guardianshipContact?.isPotentialWard !== undefined ? data.guardianshipContact.isPotentialWard : null,
      potentialWardDescription: data?.guardianshipContact?.potentialWardDescription || '',
      isFiledBankruptcy: data?.guardianshipContact?.isFiledBankruptcy !== undefined ? data.guardianshipContact.isFiledBankruptcy : null,
      bankruptcyDescription: data?.guardianshipContact?.bankruptcyDescription || '',
      isGarnished: data?.guardianshipContact?.isGarnished !== undefined ? data.guardianshipContact.isGarnished : null,
      garnishmentDescription: data?.guardianshipContact?.garnishmentDescription || '',
      isReceivership: data?.guardianshipContact?.isReceivership !== undefined ? data.guardianshipContact.isReceivership : null,
      receivershipDescription: data?.guardianshipContact?.receivershipDescription || '',
      isConvictedOfFelony: data?.guardianshipContact?.isConvictedOfFelony !== undefined ? data.guardianshipContact.isConvictedOfFelony : null,
      convictedDescription: data?.guardianshipContact?.convictedDescription || '',
      anyIncompotentPending: data?.guardianshipContact?.anyIncompotentPending !== undefined ? data.guardianshipContact.anyIncompotentPending : null,
      incompotentPendingDescription: data?.guardianshipContact?.incompotentPendingDescription || '',
    });

    const emails = data?.guardianshipContact?.emails ? data?.guardianshipContact?.emails : [{
      emailAddress: this.guardMatterData?.client?.emailAddress,
      type: 'home',
      isPrimary: true
    }];
    this.updateFormArray(this.emails, emails, this.createEmailGroup);

    const phoneNumbers = data?.guardianshipContact?.phoneNumbers ? data?.guardianshipContact?.phoneNumbers : [{
      phoneNumber: this.guardMatterData?.client?.primaryPhoneNumber,
      type: 'home',
      isPrimary: true
    }];
    this.updateFormArray(this.phoneNumbers, phoneNumbers, this.createPhoneNumberGroup);

    const guardianshipAddresses = data?.guardianshipContact?.guardianshipAddresses ? data?.guardianshipContact?.guardianshipAddresses : [{
      streetAddress: this.guardMatterData?.client?.streetAddress,
      state: this.guardMatterData?.client?.state,
      city: this.guardMatterData?.client?.city,
      zipCode: this.guardMatterData?.client?.zipCode,
      isPrimary: true
    }];
    this.updateFormArray(this.guardianshipAddresses, guardianshipAddresses, this.createAddressGroup);

    this.updateFormArray(this.otherGuardianshipAddresses, data?.guardianshipContact?.otherGuardianshipAddresses || [], this.createOtherAddressGroup);

    if (data?.guardianshipContact?.isMarried) {
      this.spouseDetails.get('spouseName')?.setValidators(Validators.required);
      this.spouseDetails.get('marriedDate')?.setValidators(Validators.required);
      this.spouseDetails.patchValue(data.guardianshipContact.spouseDetails || {});
    }

    if (data?.guardianshipContact?.isCurrentlyEmployed) {
      this.employerDetail.get('employerName')?.setValidators(Validators.required);
      this.employerDetail.get('occupation')?.setValidators(Validators.required);
      this.employerDetail.patchValue(data.guardianshipContact.employerDetail || {});
    }

    if (data?.guardianshipContact?.isEmploymentLastFiveYear) {
      this.updateFormArray(this.employerDetailLastFiveYear, data?.guardianshipContact?.employerDetailLastFiveYear || [], this.createEmployerDetailLastFiveYearGroup);
    }

    if (data?.guardianshipContact?.isBankDetailAvailable) {
      this.bankInfo.get('accountType')?.setValidators(Validators.required);
      this.bankInfo.get('accountNumber')?.setValidators([Validators.required, Validators.minLength(6), Validators.maxLength(18)]);
      this.bankInfo.patchValue(data.guardianshipContact.bankInfo || {});
    }

    if (data?.guardianshipContact?.isPotentialWard) {
      this.otherDetailsForm.get('potentialWardDescription')?.setValidators(Validators.required);
      this.otherDetailsForm.get('potentialWardDescription')?.updateValueAndValidity();
    }

    if (data?.guardianshipContact?.isFiledBankruptcy) {
      this.otherDetailsForm.get('bankruptcyDescription')?.setValidators(Validators.required);
      this.otherDetailsForm.get('bankruptcyDescription')?.updateValueAndValidity();
    }

    if (data?.guardianshipContact?.isGarnished) {
      this.otherDetailsForm.get('garnishmentDescription')?.setValidators(Validators.required);
      this.otherDetailsForm.get('garnishmentDescription')?.updateValueAndValidity();
    }

    if (data?.guardianshipContact?.isReceivership) {
      this.otherDetailsForm.get('receivershipDescription')?.setValidators(Validators.required);
      this.otherDetailsForm.get('receivershipDescription')?.updateValueAndValidity();
    }

    if (data?.guardianshipContact?.isConvictedOfFelony) {
      this.otherDetailsForm.get('convictedDescription')?.setValidators(Validators.required);
      this.otherDetailsForm.get('convictedDescription')?.updateValueAndValidity();
    }

    if (data?.guardianshipContact?.anyIncompotentPending) {
      this.otherDetailsForm.get('incompotentPendingDescription')?.setValidators(Validators.required);
      this.otherDetailsForm.get('incompotentPendingDescription')?.updateValueAndValidity();
    }
  }

  updateFormArray(formArray: FormArray, dataArray: any[], createGroupFn: () => FormGroup): void {
    formArray.clear();
    dataArray.forEach((data) => {
      const group = createGroupFn();
      group.patchValue(data);
      formArray.push(group);
    });
  }

  get emails() {
    return this.otherDetailsForm.get('emails') as FormArray;
  }

  get guardianshipAddresses() {
    return this.otherDetailsForm.get('guardianshipAddresses') as FormArray;
  }

  get phoneNumbers() {
    return this.otherDetailsForm.get('phoneNumbers') as FormArray;
  }

  get otherGuardianshipAddresses() {
    return this.otherDetailsForm.get('otherGuardianshipAddresses') as FormArray;
  }

  get spouseDetails() {
    return this.otherDetailsForm.get('spouseDetails') as FormGroup;
  }

  get employerDetail() {
    return this.otherDetailsForm.get('employerDetail') as FormGroup;
  }

  get employerDetailLastFiveYear() {
    return this.otherDetailsForm.get('employerDetailLastFiveYear') as FormArray;
  }

  get bankInfo() {
    return this.otherDetailsForm.get('bankInfo') as FormGroup;
  }

  emailValidator(control: AbstractControl): ValidationErrors | null {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(control.value) ? null : { invalidEmail: true };
  }

  createEmailGroup() {
    return new FormGroup({
      emailAddress: new FormControl('', [Validators.required]),
      type: new FormControl('home'),
      isPrimary: new FormControl(false)
    });
  }

  createAddressGroup() {
    return new FormGroup({
      streetAddress: new FormControl(''),
      state: new FormControl('OH'),
      city: new FormControl(''),
      zipCode: new FormControl(''),
      from: new FormControl(''),
      to: new FormControl(''),
      isPrimary: new FormControl(false)
    });
  }

  createPhoneNumberGroup() {
    return new FormGroup({
      phoneNumber: new FormControl('', [Validators.required, Validators.maxLength(14)]),
      type: new FormControl('home'),
      isPrimary: new FormControl(false)
    });
  }

  createOtherAddressGroup() {
    return new FormGroup({
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', Validators.required),
      from: new FormControl(''),
      to: new FormControl('')
    });
  }

  createSpouseDetailsGroup() {
    return new FormGroup({
      spouseName: new FormControl('', Validators.required),
      marriedDate: new FormControl(''),
      sameAddressAsMatter: new FormControl(false),
      streetAddress1: new FormControl(''),
      state: new FormControl('OH'),
      city: new FormControl(''),
      zipCode: new FormControl('')
    });
  }

  createEmployerDetailGroup() {
    return new FormGroup({
      employerName: new FormControl('', Validators.required),
      occupation: new FormControl('', Validators.required)
    });
  }

  createEmployerDetailLastFiveYearGroup() {
    return new FormGroup({
      employerName: new FormControl('', Validators.required),
      occupation: new FormControl('', Validators.required),
      from: new FormControl('',),
      to: new FormControl('',)
    });
  }

  onStateSelect(value: any, index: number): void {
    this.guardianshipAddresses.at(index).get('state')?.setValue(value);
  }

  onOtherStateSelect(value: any, index: number): void {
    this.otherGuardianshipAddresses.at(index).get('state')?.setValue(value);
  }

  onSpouseStateSelect(value: any, index: number): void {
    this.spouseDetails.get('state')?.setValue(value);
  }

  addEmail() {
    this.emails.push(this.createEmailGroup());
  }

  removeEmail(index: number) {
    const emailGroup = this.emails.at(index);
    if (emailGroup.get('isPrimary')?.value) {
      this.toaster.error('Primary Email Cannot be Deleted!', 'Error');
    } else {
      this.emails.removeAt(index);
    }
  }

  addAddress() {
    this.guardianshipAddresses.push(this.createAddressGroup());
  }

  removeAddress(index: number) {
    this.guardianshipAddresses.removeAt(index);
  }

  addPhoneNumber() {
    this.phoneNumbers.push(this.createPhoneNumberGroup());
  }

  removePhoneNumber(index: number) {
    this.phoneNumbers.removeAt(index);
  }

  addOtherAddress() {
    this.otherGuardianshipAddresses.push(this.createOtherAddressGroup());
  }

  removeOtherAddress(index: number) {
    this.otherGuardianshipAddresses.removeAt(index);
  }

  addEmployerDetailLastFiveYear() {
    this.employerDetailLastFiveYear.push(this.createEmployerDetailLastFiveYearGroup());
  }

  removeEmployerDetailLastFiveYear(index: number) {
    this.employerDetailLastFiveYear.removeAt(index);
  }

  onPrimaryChange(index: number) {
    this.emails.controls.forEach((group, i) => {
      if (i !== index) {
        group.get('isPrimary')?.setValue(false, { emitEvent: false });
      }
    });
  }

  onPrimaryAddressChange(index: number) {
    this.guardianshipAddresses.controls.forEach((group, i) => {
      if (i !== index) {
        group.get('isPrimary')?.setValue(false, { emitEvent: false });
      }
    });
  }

  onPrimaryPhoneChange(index: number) {
    this.phoneNumbers.controls.forEach((group, i) => {
      if (i !== index) {
        group.get('isPrimary')?.setValue(false, { emitEvent: false });
      }
    });
  }

  onOtherAddressChange(value: boolean) {
    if (value) {
      if (this.otherGuardianshipAddresses.length === 0) {
        this.addOtherAddress();
      }
    } else {
      this.otherGuardianshipAddresses.clear();
    }
  }

  onMarriedChange(value: boolean) {
    if (value) {
      this.spouseDetails.get('spouseName')?.setValidators(Validators.required);
      this.spouseDetails.get('marriedDate')?.setValidators(Validators.required);
    } else {
      this.spouseDetails.get('spouseName')?.clearValidators();
      this.spouseDetails.get('marriedDate')?.clearValidators();
      this.spouseDetails.reset();
    }
    this.spouseDetails.get('spouseName')?.updateValueAndValidity();
    this.spouseDetails.get('marriedDate')?.updateValueAndValidity();
  }

  onEmploymentChange(value: boolean) {
    if (value) {
      this.employerDetail.get('employerName')?.setValidators(Validators.required);
      this.employerDetail.get('occupation')?.setValidators(Validators.required);
      this.employerDetail.get('employerName')?.updateValueAndValidity();
      this.employerDetail.get('occupation')?.updateValueAndValidity();
    } else {
      this.employerDetail.get('employerName')?.clearValidators();
      this.employerDetail.get('occupation')?.clearValidators();
      this.employerDetail.get('employerName')?.updateValueAndValidity();
      this.employerDetail.get('occupation')?.updateValueAndValidity();
      this.employerDetail.reset();
    }
  }

  onEmploymentLastFiveYearChange(value: boolean) {
    const employerDetailLastFiveYear = this.otherDetailsForm.get('employerDetailLastFiveYear') as FormArray;
    if (value) {
      if (employerDetailLastFiveYear.length === 0) {
        employerDetailLastFiveYear.push(this.createEmployerDetailLastFiveYearGroup());
      }
      employerDetailLastFiveYear.at(0).get('employerName')?.setValidators(Validators.required);
      employerDetailLastFiveYear.at(0).get('occupation')?.setValidators(Validators.required);
      employerDetailLastFiveYear.at(0).get('employerName')?.updateValueAndValidity();
      employerDetailLastFiveYear.at(0).get('occupation')?.updateValueAndValidity();
    } else {
      employerDetailLastFiveYear.clear();
    }
  }

  onBankDetailChange(value: boolean) {
    if (value) {
      this.bankInfo.get('accountType')?.setValidators(Validators.required);
      this.bankInfo.get('accountNumber')?.setValidators([Validators.required, Validators.minLength(6), Validators.maxLength(18)]);
    } else {
      this.bankInfo.get('accountType')?.clearValidators();
      this.bankInfo.get('accountNumber')?.clearValidators();
      this.bankInfo.reset();
    }
    this.bankInfo.get('accountType')?.updateValueAndValidity();
    this.bankInfo.get('accountNumber')?.updateValueAndValidity();
  }

  onPotentialWardChange(value: boolean) {
    if (value) {
      this.otherDetailsForm.get('potentialWardDescription')?.setValidators(Validators.required);
    } else {
      this.otherDetailsForm.get('potentialWardDescription')?.clearValidators();
      this.otherDetailsForm.get('potentialWardDescription')?.reset();
    }
    this.otherDetailsForm.get('potentialWardDescription')?.updateValueAndValidity();
  }

  onFiledBankruptcyChange(value: boolean) {
    if (value) {
      this.otherDetailsForm.get('bankruptcyDescription')?.setValidators(Validators.required);
    } else {
      this.otherDetailsForm.get('bankruptcyDescription')?.clearValidators();
      this.otherDetailsForm.get('bankruptcyDescription')?.reset();
    }
    this.otherDetailsForm.get('bankruptcyDescription')?.updateValueAndValidity();
  }

  onGarnishedChange(value: boolean) {
    if (value) {
      this.otherDetailsForm.get('garnishmentDescription')?.setValidators(Validators.required);
    } else {
      this.otherDetailsForm.get('garnishmentDescription')?.clearValidators();
      this.otherDetailsForm.get('garnishmentDescription')?.reset();
    }
    this.otherDetailsForm.get('garnishmentDescription')?.updateValueAndValidity();
  }

  onReceivershipChange(value: boolean) {
    if (value) {
      this.otherDetailsForm.get('receivershipDescription')?.setValidators(Validators.required);
    } else {
      this.otherDetailsForm.get('receivershipDescription')?.clearValidators();
      this.otherDetailsForm.get('receivershipDescription')?.reset();
    }
    this.otherDetailsForm.get('receivershipDescription')?.updateValueAndValidity();
  }

  onConvictedOfFelonyChange(value: boolean) {
    if (value) {
      this.otherDetailsForm.get('convictedDescription')?.setValidators(Validators.required);
    } else {
      this.otherDetailsForm.get('convictedDescription')?.clearValidators();
      this.otherDetailsForm.get('convictedDescription')?.reset();
    }
    this.otherDetailsForm.get('convictedDescription')?.updateValueAndValidity();
  }

  onAnyIncompotentPendingChange(value: boolean) {
    if (value) {
      this.otherDetailsForm.get('incompotentPendingDescription')?.setValidators(Validators.required);
    } else {
      this.otherDetailsForm.get('incompotentPendingDescription')?.clearValidators();
      this.otherDetailsForm.get('incompotentPendingDescription')?.reset();
    }
    this.otherDetailsForm.get('incompotentPendingDescription')?.updateValueAndValidity();
  }

  onSubmit() {
    this.isSubmitted = true;
    let isEmailValid = true;

    this.emails.controls.forEach((group) => {
      const emailControl = group.get('emailAddress');
      if (emailControl && this.emailValidator(emailControl)) {
        isEmailValid = false;
      }
    });
    if (!isEmailValid) {
      this.toaster.error('Please enter a valid email address', 'Error');
      return;
    }
    if (this.otherDetailsForm.valid) {
      this.saveContactInfo();
    } else {
      this.toaster.error('Please fill out all required fields before submitting. Thank you!', 'Error');
    }
  }

  saveContactInfo(): void {
    const formValue = this.otherDetailsForm.value;

    const adjustDate = (date: any) => {
      return date instanceof Date
        ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0]
        : date;
    };

    const adjustedFormValue = {
      ...formValue,
      contactInfo: {
        ...formValue.contactInfo,
        dateOfBirth: adjustDate(formValue.contactInfo.dateOfBirth)
      },
      movedDateAtCurrentAddress: adjustDate(formValue.movedDateAtCurrentAddress),
      guardianshipAddresses: formValue.guardianshipAddresses.map((address: any) => ({
        ...address,
        from: adjustDate(address.from),
        to: adjustDate(address.to)
      })),
      otherGuardianshipAddresses: formValue.otherGuardianshipAddresses.map((address: any) => ({
        ...address,
        from: adjustDate(address.from),
        to: adjustDate(address.to)
      })),
      spouseDetails: {
        ...formValue.spouseDetails,
        marriedDate: adjustDate(formValue.spouseDetails.marriedDate)
      },
      employerDetailLastFiveYear: formValue.employerDetailLastFiveYear.map((employer: any) => ({
        ...employer,
        from: adjustDate(employer.from),
        to: adjustDate(employer.to)
      }))
    };

    const payload = {
      ...this.surveyData,
      documentKey: "guardianship_" + this.guardMatterId,
      guardianshipContact: adjustedFormValue
    };
    this.onOpeningSurveyUpdate(payload);

  }

  onOpeningSurveyUpdate(payload: any) {
    this.guardSurveyService.saveGuardOpeningSurvey(GUARDIANSHIP_OPENING_SURVEY, payload).subscribe({
      next: (response) => {
        if (response?.data?.updateGuardianOpeningSurvey) {
          this.isSubmitted = false;
          this.guardSurveyService.surveyDataSubject.next(payload);
          this.toaster.success('Survey saved successfully', 'Success');
        } else {
          this.isSubmitted = false;
          this.toaster.error('Failed to save survey', 'Error');
        }
      },
      error: (error) => {
        this.isSubmitted = false;
        this.toaster.error('Failed to save survey', 'Error');
      }
    });
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const key = event.key;
    if (!/^\d$/.test(key) && key !== 'Backspace' && key !== 'Tab' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
      event.preventDefault();
    }
  }

  onBack() {
    this.backEvent.emit('fromContactInfo');
  }
}