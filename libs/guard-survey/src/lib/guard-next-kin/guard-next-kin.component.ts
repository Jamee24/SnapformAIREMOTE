import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { STATES } from '../guard.constant';
import { SearchableDropdownComponent } from 'libs/survey/src/lib/searchable-dropdown/searchable-dropdown.component';
import { ToastService } from 'src/app/services/toaster.service';
import { GuardSurveyService } from '../guard-survey.service';
import { GUARDIANSHIP_OPENING_SURVEY } from 'libs/survey/src/lib/graphQL/mutation';

@Component({
  selector: 'guard-next-kin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SearchableDropdownComponent],
  templateUrl: './guard-next-kin.component.html',
  styleUrls: ['./guard-next-kin.component.scss'],
})
export class GuardNextKinComponent {
  @Output() backEvent = new EventEmitter<string>();
  isSubmitted = false;
  nextKinForm: FormGroup;
  states = STATES;
  guardMatterId: any;
  guardMatterData: any;
  surveyData: any;

  constructor(
    private toaster: ToastService,
    private guardSurveyService: GuardSurveyService
  ) {
    this.nextKinForm = new FormGroup({
      isMarried: new FormControl(null),
      spouseDetails: new FormControl(null),
      hasChildren: new FormControl(null),
      childrenDetails: new FormArray([]),
      areParentsAlive: new FormControl(null),
      parentsDetails: new FormArray([]),
      areCloseRelativesAlive: new FormControl(null),
      closeRelativesDetails: new FormArray([]),
      hasOtherFamilyMembers: new FormControl(null),
      otherFamilyMembers: new FormArray([]),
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
            this.updateNextKinForm(data?.nextOfKin);
          }
        });
      } else {
        this.toaster.error('Something went wrong', 'Error');
      }
    });
  }

  updateNextKinForm(data: any): void {
    this.nextKinForm.patchValue({
      isMarried: data?.isMarried !== undefined ? data?.isMarried : null,
      hasChildren: data?.hasChildren !== undefined ? data?.hasChildren : null,
      areParentsAlive: data?.areParentsAlive !== undefined ? data?.areParentsAlive : null,
      areCloseRelativesAlive: data?.areCloseRelativesAlive !== undefined ? data?.areCloseRelativesAlive : null,
      hasOtherFamilyMembers: data?.hasOtherFamilyMembers !== undefined ? data?.hasOtherFamilyMembers : null,
    });

    if (data?.isMarried && data?.spouseDetails) {
      const spouseDetailsGroup = new FormGroup({
        spouseName: new FormControl(data.spouseDetails.spouseName || '', Validators.required),
        streetAddress: new FormControl(data.spouseDetails.streetAddress || '', Validators.required),
        state: new FormControl(data.spouseDetails.state || 'OH', Validators.required),
        city: new FormControl(data.spouseDetails.city || '', Validators.required),
        zipCode: new FormControl(data.spouseDetails.zipCode || '', [Validators.required, Validators.maxLength(5)]),
        isDeceased: new FormControl(data.spouseDetails.isDeceased || false),
        isServiceWaived: new FormControl(data.spouseDetails.isServiceWaived || false),
      });
      this.nextKinForm.setControl('spouseDetails', spouseDetailsGroup);
    }

    const childrenDetails = data?.childrenDetails || [];
    this.childrenDetails.clear();
    childrenDetails.forEach((child: any) => {
      const group = this.createChildGroup();
      group.patchValue(child);
      this.childrenDetails.push(group);
    });

    const parentsDetails = data?.parentsDetails || [];
    this.parentsDetails.clear();
    parentsDetails.forEach((parent: any) => {
      const group = this.createParentGroup();
      group.patchValue(parent);
      this.parentsDetails.push(group);
    });

    const closeRelativesDetails = data?.closeRelativesDetails || [];
    this.closeRelativesDetails.clear();
    closeRelativesDetails.forEach((relative: any) => {
      const group = this.createCloseRelativeGroup();
      group.patchValue(relative);
      this.closeRelativesDetails.push(group);
    });

    const otherFamilyMembers = data?.otherFamilyMembers || [];
    this.otherFamilyMembers.clear();
    otherFamilyMembers.forEach((member: any) => {
      const group = this.createFamilyMemberGroup();
      group.patchValue(member);
      this.otherFamilyMembers.push(group);
    });
  }

  get spouseDetails(): FormGroup | null {
    return this.nextKinForm.get('spouseDetails') as FormGroup;
  }

  get childrenDetails(): FormArray {
    return this.nextKinForm.get('childrenDetails') as FormArray;
  }
  
  get parentsDetails(): FormArray {
    return this.nextKinForm.get('parentsDetails') as FormArray;
  }
  
  get closeRelativesDetails(): FormArray {
    return this.nextKinForm.get('closeRelativesDetails') as FormArray;
  }

  get otherFamilyMembers(): FormArray {
    return this.nextKinForm.get('otherFamilyMembers') as FormArray;
  }

  onMarriedChange(value: boolean) {
    if (value) {
      const spouseDetailsGroup = new FormGroup({
        spouseName: new FormControl('', Validators.required),
        streetAddress: new FormControl('', Validators.required),
        state: new FormControl('OH', Validators.required),
        city: new FormControl('', Validators.required),
        zipCode: new FormControl('', [Validators.required, Validators.maxLength(5)]),
        isDeceased: new FormControl(false),
        isServiceWaived: new FormControl(false),
      });
      this.nextKinForm.setControl('spouseDetails', spouseDetailsGroup);
    } else {
      this.nextKinForm.setControl('spouseDetails', new FormControl(null));
    }
  }

  onChildrenChange(value: boolean) {
    if (value) {
      this.childrenDetails.push(this.createChildGroup());
    } else {
      this.childrenDetails.clear();
    }
  }

  onParentsAliveChange(value: boolean) {
    if (value) {
      this.parentsDetails.push(this.createParentGroup());
    } else {
      this.parentsDetails.clear();
    }
  }

  onCloseRelativesAliveChange(value: boolean) {
    if (value) {
      this.closeRelativesDetails.push(this.createCloseRelativeGroup());
    } else {
      this.closeRelativesDetails.clear();
    }
  }

  onOtherFamilyMembersChange(value: boolean) {
    if (value) {
      this.otherFamilyMembers.push(this.createFamilyMemberGroup());
    } else {
      this.otherFamilyMembers.clear();
    }
  }

  createChildGroup(): FormGroup {
    return new FormGroup({
      childName: new FormControl('', Validators.required),
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', [Validators.required, Validators.maxLength(5)]),
      relationship: new FormControl('', Validators.required),
      isMinor: new FormControl(false),
      isServiceWaived: new FormControl(false),
    });
  }

  createParentGroup(): FormGroup {
    return new FormGroup({
      childName: new FormControl('', Validators.required),
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', [Validators.required, Validators.maxLength(5)]),
      relationship: new FormControl('', Validators.required),
    });
  }
  
  createCloseRelativeGroup(): FormGroup {
    return new FormGroup({
      childName: new FormControl('', Validators.required),
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', [Validators.required, Validators.maxLength(5)]),
      isDeceased: new FormControl(false),
      isMinor: new FormControl(false),
      isServiceWaived: new FormControl(false),
    });
  }

  createFamilyMemberGroup(): FormGroup {
    return new FormGroup({
      childName: new FormControl('', Validators.required), // Updated from parentName to relativeName
      streetAddress: new FormControl('', Validators.required),
      state: new FormControl('OH', Validators.required),
      city: new FormControl('', Validators.required),
      zipCode: new FormControl('', [Validators.required, Validators.maxLength(5)]),
      isDeceased: new FormControl(false), // Added field for "Deceased"
      isMinor: new FormControl(false), // Added field for "Minor"
      isServiceWaived: new FormControl(false), // Added field for "Service Waived"
    });
  }

  addChild() {
    this.childrenDetails.push(this.createChildGroup());
  }

  removeChild(index: number) {
    this.childrenDetails.removeAt(index);
  }

  addParent() {
    this.parentsDetails.push(this.createParentGroup());
  }

  removeParent(index: number) {
    this.parentsDetails.removeAt(index);
  }

  addCloseRelative() {
    this.closeRelativesDetails.push(this.createCloseRelativeGroup());
  }

  removeCloseRelative(index: number) {
    this.closeRelativesDetails.removeAt(index);
  }

  addFamilyMember() {
    this.otherFamilyMembers.push(this.createFamilyMemberGroup());
  }

  removeFamilyMember(index: number) {
    this.otherFamilyMembers.removeAt(index);
  }

  onStateSelect(value: any) {
    this.spouseDetails?.get('state')?.setValue(value);
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const key = event.key;
    if (!/^\d$/.test(key) && key !== 'Backspace' && key !== 'Tab' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
      event.preventDefault();
    }
  }

  onSubmit() {
    this.isSubmitted = true;
    if (this.nextKinForm.valid) {
      this.saveNextKin();
      console.log(this.nextKinForm.value);
    } else {
      this.toaster.error('Please fill out all required fields before submitting. Thank you!', 'Error');
    }
  }

  saveNextKin() {
    const payload = {
      ...this.surveyData,
      documentKey: "guardianship_" + this.guardMatterId,
      nextOfKin: this.nextKinForm.value,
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
    this.backEvent.emit('fromNextOfKin');
  }
}