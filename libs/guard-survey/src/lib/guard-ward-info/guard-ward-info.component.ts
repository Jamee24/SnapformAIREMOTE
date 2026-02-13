import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, FormArray } from '@angular/forms';
import { STATES } from '../guard.constant';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { SearchableDropdownComponent } from 'libs/survey/src/lib/searchable-dropdown/searchable-dropdown.component';
import { GuardSurveyService } from '../guard-survey.service';
import { ToastService } from 'src/app/services/toaster.service';
import { ALL_COURTS_QUERY } from 'libs/survey/src/lib/graphQL/queries';
import { GUARDIANSHIP_OPENING_SURVEY } from 'libs/survey/src/lib/graphQL/mutation';

@Component({
  selector: 'guard-ward-info',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDatepickerModule, MatFormFieldModule, MatInputModule, MatNativeDateModule, SearchableDropdownComponent],
  templateUrl: './guard-ward-info.component.html',
  styleUrls: ['./guard-ward-info.component.scss'],
})
export class GuardWardInfoComponent {
  wardInfoForm: FormGroup;
  states = STATES;
  isSubmitted = false;
  guardMatterData: any;
  guardMatterId: any;
  courts: any[] = [];
  surveyData: any;
  beneficiaries = [
    { label: 'John Doe', value: 'john_doe' },
    { label: 'Jane Smith', value: 'jane_smith' },
    { label: 'Other', value: 'other' }
  ];
  @Output() backEvent = new EventEmitter<string>();

  constructor(
    private toaster: ToastService,
    private guardSurveyService: GuardSurveyService
  ) {
    this.wardInfoForm = new FormGroup({
      appointmentType: new FormControl(null),
      incompetencyDescription: new FormControl('', Validators.maxLength(1024)), // Add maxLength validation
      isCurrentAddress: new FormControl(null), // Yes/No toggle
      currentAddresses: new FormControl(null), // Initialize as null
      isFormerAddress: new FormControl(null), // Yes/No toggle for former addresses
      formerAddresses: new FormArray([]), // FormArray for former addresses
      isDivorced: new FormControl(null), // Yes/No toggle for divorce
      court: new FormControl(''), // Court dropdown
      isDivorcePending: new FormControl(null), // Yes/No toggle for divorce proceedings pending
      timePeriodType: new FormControl(null), // Yes/No toggle for time period
      from: new FormControl(''), // From date
      to: new FormControl(''), // To date
      isChargedOrConvicted: new FormControl(null), // Yes/No toggle for charges or convictions
      chargesOrConvictions: new FormArray([]),
      hasMilitaryService: new FormControl(null), // Yes/No toggle for military service
      militaryService: new FormControl(null), // Initialize as null
      medicationsDescription: new FormControl('', Validators.maxLength(1024)), // Add maxLength validation
      assistanceDetails: new FormArray([]),
      hasRepresentativePayee: new FormControl(null), // Yes/No toggle for representative payee
      representativePayees: new FormArray([]), // FormArray for representative payees
      hasNominatedGuardian: new FormControl(null), // Yes/No toggle for nominated guardian
      nominatedBeneficiary: new FormControl(""), // Set default value to an empty string
      isDocumentAttached: new FormControl(null), // Yes/No toggle for document attachment
      isPermanentAddressAcknowledged: new FormControl(null), // Yes/No toggle for permanent address acknowledgment
      limitedPowersDescription: new FormControl('', Validators.maxLength(1024)), // Add maxLength validation
    });
    this.guardMatterId = localStorage.getItem('guardMatterId');
  }
  
  ngOnInit() {
    this.getAllCourts();
    this.guardSurveyService.surveyDataSubject.subscribe((surveyData) => {
        this.surveyData = surveyData;
    });

    this.guardSurveyService.guardMatterByIdData$.subscribe((data) => {
      if (data) {
        this.guardMatterData = data;
        this.guardSurveyService.surveyData$.subscribe((data) => {
          if (data.wardInformation) {
            this.updateWardInfoForm(data?.wardInformation);
          }
        })
      } else {
        this.toaster.error('Something went wrong', 'Error');
      }
    });

    // Initialize assistanceDetails with a single control if empty
    if (this.assistanceDetails.length === 0) {
        this.addAssistanceDetail();
    }
  }

  getAllCourts() {
    this.guardSurveyService.getCourts(ALL_COURTS_QUERY).subscribe({
      next: (response) => {
        if (response?.data?.courtsList?.nodes) {
          const allCourts = response?.data?.courtsList?.nodes;
          this.courts = allCourts.filter((court: any) => court.isActive);
        } else {
          this.toaster.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {
        this.toaster.error('Something went wrong', 'Error');
      }
    });
  }

  updateWardInfoForm(data: any): void {
    this.wardInfoForm.patchValue({
      appointmentType: data?.appointmentType || null,
      incompetencyDescription: data?.incompetencyDescription || '',
      isCurrentAddress: data?.isCurrentAddress !== undefined ? data?.isCurrentAddress : null,
      isFormerAddress: data?.isFormerAddress !== undefined ? data?.isFormerAddress : null,
      isDivorced: data?.isDivorced !== undefined ? data?.isDivorced : null,
      court: data?.court || '',
      isDivorcePending: data?.isDivorcePending !== undefined ? data?.isDivorcePending : null,
      timePeriodType: data?.timePeriodType || null,
      from: data?.from || '',
      to: data?.to || '',
      isChargedOrConvicted: data?.isChargedOrConvicted !== undefined ? data?.isChargedOrConvicted : null,
      hasMilitaryService: data?.hasMilitaryService !== undefined ? data?.hasMilitaryService : null,
      medicationsDescription: data?.medicationsDescription || '',
      hasRepresentativePayee: data?.hasRepresentativePayee !== undefined ? data?.hasRepresentativePayee : null,
      hasNominatedGuardian: data?.hasNominatedGuardian !== undefined ? data?.hasNominatedGuardian : null,
      nominatedBeneficiary: data?.nominatedBeneficiary || '',
      isDocumentAttached: data?.isDocumentAttached !== undefined ? data?.isDocumentAttached : null,
      isPermanentAddressAcknowledged: data?.isPermanentAddressAcknowledged !== undefined ? data?.isPermanentAddressAcknowledged : null,
      limitedPowersDescription: data?.limitedPowersDescription || '',
      assistanceDetails: [], // Initialize as empty array
      representativePayees: [], // Initialize as empty array
    });

    if (data?.isCurrentAddress && data?.currentAddresses) {
      const currentAddressGroup = new FormGroup({
        name: new FormControl(data.currentAddresses.name || '', Validators.required),
        streetAddress: new FormControl(data.currentAddresses.streetAddress || '', Validators.required),
        state: new FormControl(data.currentAddresses.state || 'OH', Validators.required),
        city: new FormControl(data.currentAddresses.city || '', Validators.required),
        zipCode: new FormControl(data.currentAddresses.zipCode || '', Validators.required),
        from: new FormControl(data.currentAddresses.from || ''),
        to: new FormControl(data.currentAddresses.to || '')
      });
      this.wardInfoForm.setControl('currentAddresses', currentAddressGroup);
    }

    const formerAddresses = data?.formerAddresses || [];
    this.formerAddresses.clear();
    formerAddresses.forEach((address: any) => {
      const group = this.createAddressGroup();
      group.patchValue(address);
      this.formerAddresses.push(group);
    });

    const chargesOrConvictions = data?.chargesOrConvictions || [];
    this.chargesOrConvictions.clear();
    chargesOrConvictions.forEach((charge: any) => {
      const group = this.createChargeOrConvictionGroup();
      group.patchValue(charge);
      this.chargesOrConvictions.push(group);
    });

    const assistanceDetails = data?.assistanceDetails || [];
    this.assistanceDetails.clear();
    assistanceDetails.forEach((description: string) => {
      this.assistanceDetails.push(new FormGroup({
        description: new FormControl(description, [Validators.required, Validators.maxLength(1024)])
      }));
    });

    const representativePayees = data?.representativePayees || [];
    this.representativePayees.clear();
    representativePayees.forEach((name: string) => {
      this.representativePayees.push(new FormGroup({
        name: new FormControl(name, Validators.required)
      }));
    });

    if (data?.hasMilitaryService) {
      this.wardInfoForm.setControl(
        'militaryService',
        new FormGroup({
          militaryId: new FormControl(data?.militaryService?.militaryId || null, Validators.required),
          branchOfService: new FormControl(data?.militaryService?.branchOfService || null, Validators.required),
          startDate: new FormControl(data?.militaryService?.startDate || null),
          endDate: new FormControl(data?.militaryService?.endDate || null)
        })
      );
    }
  }

  get currentAddresses() {
    return this.wardInfoForm.get('currentAddresses') as FormGroup;
  }

  get formerAddresses(): FormArray {
    return this.wardInfoForm.get('formerAddresses') as FormArray;
  }

  get chargesOrConvictions(): FormArray {
    return this.wardInfoForm.get('chargesOrConvictions') as FormArray;
  }

  get assistanceDetails(): FormArray {
    return this.wardInfoForm.get('assistanceDetails') as FormArray;
  }

  get representativePayees(): FormArray {
    return this.wardInfoForm.get('representativePayees') as FormArray;
  }

  createAddressGroup(): FormGroup {
    return new FormGroup({
      name: new FormControl('', Validators.required),
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', Validators.required),
      from: new FormControl(''),
      to: new FormControl('')
    });
  }

  onShowCurrentAddressesChange(value: boolean): void {
    if (value) {
      this.wardInfoForm.setControl(
        'currentAddresses',
        new FormGroup({
          name: new FormControl(null, Validators.required),
          streetAddress: new FormControl(null, Validators.required),
          state: new FormControl('OH', Validators.required),
          city: new FormControl(null, Validators.required),
          zipCode: new FormControl(null, Validators.required),
          from: new FormControl(null),
          to: new FormControl(null)
        })
      );
    } else {
      this.wardInfoForm.setControl('currentAddresses', new FormControl(null));
    }
  }

  onFormerAddressesToggleChange(value: boolean): void {
    const formerAddresses = this.wardInfoForm.get('formerAddresses') as FormArray;
    if (value) {
      if (formerAddresses.length === 0) {
        formerAddresses.push(this.createAddressGroup());
      }
      formerAddresses.controls.forEach((group) => {
        group.get('name')?.setValidators(Validators.required);
        group.get('streetAddress')?.setValidators(Validators.required);
        group.get('state')?.setValidators(Validators.required);
        group.get('city')?.setValidators(Validators.required);
        group.get('zipCode')?.setValidators(Validators.required);
        group.get('name')?.updateValueAndValidity();
        group.get('streetAddress')?.updateValueAndValidity();
        group.get('state')?.updateValueAndValidity();
        group.get('city')?.updateValueAndValidity();
        group.get('zipCode')?.updateValueAndValidity();
      });
    } else {
      formerAddresses.clear();
    }
  }

  addFormerAddress(): void {
    this.formerAddresses.push(this.createAddressGroup());
  }

  removeFormerAddress(index: number): void {
    this.formerAddresses.removeAt(index);
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const key = event.key;
    if (!/^\d$/.test(key) && key !== 'Backspace' && key !== 'Tab' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
      event.preventDefault();
    }
  }

  onCurrentAddressStateSelect(value: any): void {
    this.wardInfoForm.get('currentAddresses.state')?.setValue(value);
  }

  onFormerAddressStateSelect(value: any, index: number): void {
    const formerAddresses = this.wardInfoForm.get('formerAddresses') as FormArray;
    formerAddresses.at(index).get('state')?.setValue(value);
  }

  onChargesOrConvictionsStateSelect(value: any, index: number): void {
    const chargesOrConvictions = this.wardInfoForm.get('chargesOrConvictions') as FormArray;
    chargesOrConvictions.at(index).get('state')?.setValue(value);
  }

  onDivorcedChange(value: boolean): void {
    const courtControl = this.wardInfoForm.get('court');
    if (value) {
      courtControl?.setValidators(Validators.required);
    } else {
      courtControl?.clearValidators();
      courtControl?.setValue('');
    }
    courtControl?.updateValueAndValidity();
  }

  createChargeOrConvictionGroup(): FormGroup {
    return new FormGroup({
      chargeOrConviction: new FormControl('', Validators.required),
      date: new FormControl(''),
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', Validators.required),
      from: new FormControl(''),
      to: new FormControl('')
    });
  }

  onChargesOrConvictionsToggleChange(value: boolean): void {
    const chargesOrConvictions = this.wardInfoForm.get('chargesOrConvictions') as FormArray;
    if (value) {
      if (chargesOrConvictions.length === 0) {
        chargesOrConvictions.push(this.createChargeOrConvictionGroup());
      }
      chargesOrConvictions.controls.forEach((group) => {
        group.get('chargeOrConviction')?.setValidators(Validators.required);
        group.get('streetAddress')?.setValidators(Validators.required);
        group.get('state')?.setValidators(Validators.required);
        group.get('city')?.setValidators(Validators.required);
        group.get('zipCode')?.setValidators(Validators.required);

        group.get('chargeOrConviction')?.updateValueAndValidity();
        group.get('streetAddress')?.updateValueAndValidity();
        group.get('state')?.updateValueAndValidity();
        group.get('city')?.updateValueAndValidity();
        group.get('zipCode')?.updateValueAndValidity();
      });
    } else {
      chargesOrConvictions.clear();
    }
  }

  addChargeOrConviction(): void {
    this.chargesOrConvictions.push(this.createChargeOrConvictionGroup());
  }

  removeChargeOrConviction(index: number): void {
    this.chargesOrConvictions.removeAt(index);
  }

  onMilitaryServiceChange(value: boolean): void {
    if (value) {
      this.wardInfoForm.setControl(
        'militaryService',
        new FormGroup({
          militaryId: new FormControl(null, Validators.required),
          branchOfService: new FormControl(null, Validators.required),
          startDate: new FormControl(null),
          endDate: new FormControl(null)
        })
      );
    } else {
      this.wardInfoForm.setControl('militaryService', new FormControl(null));
    }
  }

  addAssistanceDetail(): void {
    this.assistanceDetails.push(
      new FormGroup({
        description: new FormControl('', [Validators.required, Validators.maxLength(1024)]) // Add maxLength validation,
      })
    );
  }

  removeAssistanceDetail(index: number): void {
    this.assistanceDetails.removeAt(index);
  }

  addRepresentativePayee(): void {
    this.representativePayees.push(
      new FormGroup({
        name: new FormControl('', Validators.required)
      })
    );
  }

  removeRepresentativePayee(index: number): void {
    this.representativePayees.removeAt(index);
  }

  onRepresentativePayeeChange(value: boolean): void {
    if (value) {
      if (this.representativePayees.length === 0) {
        this.addRepresentativePayee();
      }
    } else {
      this.representativePayees.clear();
    }
  }

  onNominatedGuardianChange(value: boolean): void {
    const beneficiaryControl = this.wardInfoForm.get('nominatedBeneficiary');
    if (value) {
      beneficiaryControl?.setValidators(Validators.required);
    } else {
      beneficiaryControl?.clearValidators();
      beneficiaryControl?.setValue('');
    }
    beneficiaryControl?.updateValueAndValidity();
  }

  onSubmit() {
    this.isSubmitted = true;
    if (this.wardInfoForm.valid) {
      this.saveWardInfo(); // Call saveWardInfo method
    } else {
      this.toaster.error('Please fill out all required fields before submitting. Thank you!', 'Error');
    }
  }

  saveWardInfo(): void {
    const formValue = this.wardInfoForm.value;
    const adjustDate = (date: any) => {
      return date instanceof Date
        ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0]
        : date;
    };

    const adjustedFormValue = {
      ...formValue,
      from: adjustDate(formValue.from),
      to: adjustDate(formValue.to),
      currentAddresses: formValue.currentAddresses
        ? {
            ...formValue.currentAddresses,
            from: adjustDate(formValue.currentAddresses.from),
            to: adjustDate(formValue.currentAddresses.to),
          }
        : null,
      formerAddresses: formValue.formerAddresses.map((address: any) => ({
        ...address,
        from: adjustDate(address.from),
        to: adjustDate(address.to),
      })),
      chargesOrConvictions: formValue.chargesOrConvictions.map((charge: any) => ({
        ...charge,
        from: adjustDate(charge.from),
        to: adjustDate(charge.to),
      })),
      militaryService: formValue.militaryService
        ? {
            ...formValue.militaryService,
            startDate: adjustDate(formValue.militaryService.startDate),
            endDate: adjustDate(formValue.militaryService.endDate),
          }
        : null,
      representativePayees: formValue.representativePayees.map((payee: any) => payee.name),
      assistanceDetails: formValue.assistanceDetails.map((detail: any) => detail.description),
    };

    const payload = {
      ...this.surveyData,
      documentKey: "guardianship_" + this.guardMatterId,
      wardInformation: adjustedFormValue,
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
      error: () => {
        this.isSubmitted = false;
        this.toaster.error('Failed to save survey', 'Error');
      },
    });
  }

  onBack() {
    this.backEvent.emit('fromWardsInfo');
  }

}