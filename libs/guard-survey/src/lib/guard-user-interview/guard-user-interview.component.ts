import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule, Validators, FormControl, FormArray } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { NgxMaterialTimepickerComponent, NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { ToastService } from 'src/app/services/toaster.service';
import { GuardSurveyService } from '../guard-survey.service';
import { GUARDIANSHIP_OPENING_SURVEY } from 'libs/survey/src/lib/graphQL/mutation';
import { ConfirmPopUpComponent } from '@kingprobatesurvey/survey-lib';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'guard-user-interview',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDatepickerModule, MatFormFieldModule, MatInputModule, MatNativeDateModule, NgxMaterialTimepickerModule, MatSelectModule],
  templateUrl: './guard-user-interview.component.html',
  styleUrls: ['./guard-user-interview.component.scss'],
})
export class GuardUserInterviewComponent {
  @ViewChild('timePicker') timePicker!: NgxMaterialTimepickerComponent;
  @Output() backEvent = new EventEmitter<string>();
  userInterviewForm: FormGroup;
  isSubmitted = false;
  guardMatterId: any;
  guardMatterData: any;
  surveyData: any;
  dummyArray = [
    {
      display: 'John Doe | Son',
      value: 'John Doe'
    },
    {
      display: 'Jane Smith | Mother',
      value: 'Jane Smith'
    },
    {
      display: 'Robert Brown | Father',
      value: 'Robert Brown'
    }
  ];
  dummyArray2 = [
    { value: 'John Doe', display: 'John Doe | Son' },
    { value: 'Jane Smith', display: 'Jane Smith | Mother' },
    { value: 'Robert Brown', display: 'Robert Brown | Father' }
  ];

  constructor(
    private toaster: ToastService,
    private guardSurveyService: GuardSurveyService,
    private dialog: MatDialog
  ) {
    this.userInterviewForm = new FormGroup({
      isMotionToExpediteHearing: new FormControl(null),
      expediteHearingDate: new FormControl(null),
      expediteHearingTime: new FormControl(null),
      expediteHearingDescription: new FormControl(''),
      anyWaiverOfNoticeAndConsentPerson: new FormControl(null),
      consentPersons: new FormControl([]),
      noticePersons: new FormControl([]),
      isNominatedPersonListedOn150: new FormControl(null),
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
            this.updateUserInterviewForm(data?.guardianUInterview);
          }
        });
      } else {
        this.toaster.error('Something went wrong', 'Error');
      }
    });
  }

  updateUserInterviewForm(data: any) {
    this.userInterviewForm.patchValue({
      isMotionToExpediteHearing: data?.isMotionToExpediteHearing,
      expediteHearingDate: data?.expediteHearingDate,
      expediteHearingTime: data?.expediteHearingTime,
      expediteHearingDescription: data?.expediteHearingDescription,
      anyWaiverOfNoticeAndConsentPerson: data?.anyWaiverOfNoticeAndConsentPerson,
      consentPersons: data?.consentPersons || [],
      noticePersons: data?.noticePersons || [],
      isNominatedPersonListedOn150: data?.isNominatedPersonListedOn150,
    });

    if (data?.isMotionToExpediteHearing) {
      this.userInterviewForm.get('expediteHearingDate')?.setValidators(Validators.required);
      this.userInterviewForm.get('expediteHearingTime')?.setValidators(Validators.required);
      this.userInterviewForm.get('expediteHearingDescription')?.setValidators(Validators.required);
      this.userInterviewForm.get('expediteHearingDate')?.updateValueAndValidity();
      this.userInterviewForm.get('expediteHearingTime')?.updateValueAndValidity();
      this.userInterviewForm.get('expediteHearingDescription')?.updateValueAndValidity();
    }

    if (data?.anyWaiverOfNoticeAndConsentPerson) {
      this.userInterviewForm.get('consentPersons')?.setValidators(Validators.required);
      this.userInterviewForm.get('noticePersons')?.setValidators(Validators.required);
      this.userInterviewForm.get('noticePersons')?.updateValueAndValidity();
      this.userInterviewForm.get('consentPersons')?.updateValueAndValidity();
    }

  }

  get consentPersons(): FormArray {
    return this.userInterviewForm.get('consentPersons') as FormArray;
  }

  get noticePersons(): FormArray {
    return this.userInterviewForm.get('noticePersons') as FormArray;
  }

  onMotionToExpediteChange(value: boolean): void {
    if (value) {
      this.userInterviewForm.get('expediteHearingDate')?.setValidators(Validators.required);
      this.userInterviewForm.get('expediteHearingTime')?.setValidators(Validators.required);
      this.userInterviewForm.get('expediteHearingDescription')?.setValidators(Validators.required);
    } else {
      this.userInterviewForm.get('expediteHearingDate')?.clearValidators();
      this.userInterviewForm.get('expediteHearingTime')?.clearValidators();
      this.userInterviewForm.get('expediteHearingDescription')?.clearValidators();
      this.userInterviewForm.patchValue({
        expediteHearingDate: null,
        expediteHearingTime: null,
        expediteHearingDescription: ''
      });
    }
    this.userInterviewForm.get('expediteHearingDate')?.updateValueAndValidity();
    this.userInterviewForm.get('expediteHearingTime')?.updateValueAndValidity();
    this.userInterviewForm.get('expediteHearingDescription')?.updateValueAndValidity();
  }

  onWaiverOfNoticeAndConsentChange(value: boolean): void {
    if (value) {
      this.userInterviewForm.get('consentPersons')?.setValidators(Validators.required);
      this.userInterviewForm.get('noticePersons')?.setValidators(Validators.required);
    } else {
      this.userInterviewForm.get('consentPersons')?.clearValidators();
      this.userInterviewForm.get('noticePersons')?.clearValidators();
      this.userInterviewForm.patchValue({
        consentPersons: [],
        noticePersons: [],
      });
    }
    this.userInterviewForm.get('consentPersons')?.updateValueAndValidity();
    this.userInterviewForm.get('noticePersons')?.updateValueAndValidity();
  }

  getConsentDisplay(value: string): string {
    const consent = this.dummyArray.find(option => option.value === value);
    return consent ? consent.display : value;
  }

  getNoticeDisplay(value: string): string {
    const notice = this.dummyArray2.find(option => option.value === value);
    return notice ? notice.display : value;
  }

  removeConsent(value: string): void {
    const consentOptions = this.userInterviewForm.get('consentPersons')?.value || [];
    const index = consentOptions.indexOf(value);
    if (index >= 0) {
      consentOptions.splice(index, 1);
      this.userInterviewForm.get('consentPersons')?.setValue(consentOptions);
    }
  }

  removeNotice(value: string): void {
    const noticeOptions = this.userInterviewForm.get('noticePersons')?.value || [];
    const noticeIndex = noticeOptions.indexOf(value);
    if (noticeIndex >= 0) {
      noticeOptions.splice(noticeIndex, 1);
      this.userInterviewForm.get('noticePersons')?.setValue(noticeOptions);
    }
  }

  onSubmit(): void {
    this.isSubmitted = true;
    if (this.userInterviewForm.valid) {
      this.saveUserInterview();    
    } else {
      this.toaster.error('Please fill out all required fields before submitting. Thank you!', 'Error');
    }
  }

  saveUserInterview(): void {
    const formValue = this.userInterviewForm.value;
    
    const adjustDate = (date: any) => {
      return date instanceof Date 
        ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0] 
        : date;
    };

    const adjustedFormValue = {
      ...formValue,
      expediteHearingDate: adjustDate(formValue.expediteHearingDate),
    }

    const payload = {
      ...this.surveyData,
      documentKey: "guardianship_" + this.guardMatterId,
      guardianUInterview: adjustedFormValue,
    };

    this.onOpeningSurveyUpdate(payload);
  }

  onOpeningSurveyUpdate(payload: any) {
    this.guardSurveyService.saveGuardOpeningSurvey(GUARDIANSHIP_OPENING_SURVEY, payload).subscribe({
      next: (response) => {
        if(response?.data?.updateGuardianOpeningSurvey) {
          this.isSubmitted = false;
          this.guardSurveyService.surveyDataSubject.next(payload);
          this.showSurveyCompletedModal();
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

  showSurveyCompletedModal() {
    this.dialog.open(ConfirmPopUpComponent, {
      width: '550px',
      height: 'auto',
      data: {
       isFromLawFirm: true
      }
    });
  }

  onBack() {
    this.backEvent.emit('fromUserInterview');
  }
}