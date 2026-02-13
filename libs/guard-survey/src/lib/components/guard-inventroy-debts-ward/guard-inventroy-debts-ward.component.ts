import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { STATES } from '../../guard.constant';
import { CommonModule } from '@angular/common';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SearchableDropdownComponent } from 'libs/survey/src/lib/searchable-dropdown/searchable-dropdown.component';
import { NumberFormatDirective } from '../../directives/number-format.directive';
import { ToastService } from 'src/app/services/toaster.service';
import { GuardSurveyFormService } from '../../services/guard-survey-form.service';


type Field = {
  key: string;
  label: string;
  type: string;
  validators?: any[];
  maskNumberFormat?: boolean;
  options?: { value: string; label: string }[];
  default?: string;
};

@Component({
  selector: 'guard-inventroy-debts-ward',
  templateUrl: './guard-inventroy-debts-ward.component.html',
  styleUrls: ['./guard-inventroy-debts-ward.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SearchableDropdownComponent,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule,
    NumberFormatDirective,
  ],
})
export class GuardInventroyDebtsWardComponent implements OnInit {
  DataForm!: FormGroup;
  isSubmitted = false;
  states = STATES;


  // Questions Array
  questions: { label: string; control: string; array: string; fields: Field[]; }[] = [
    {
      label: 'Does the Ward have mortgages?',
      control: 'hasmortgages',
      array: 'mortgagesDetails',
      fields: [
        {
          key: 'balanceOwned',
          label: 'Balance Owed',
          type: 'number',
          maskNumberFormat: true,
          validators: [Validators.required],
        },
        {
          key: 'streetAddress',
          label: 'Street Address',
          type: 'text',
          validators: [Validators.required],
        },
        {
          key: 'state',
          label: 'State',
          default: 'OH',
          type: 'dropdown',
          validators: [Validators.required],
        },
        {
          key: 'city',
          label: 'City',
          type: 'text',
          validators: [Validators.required],
        },
        {
          key: 'zipCode',
          label: 'Zip Code',
          type: 'number',
          validators: [Validators.required],
        },
        {
          key: 'postalOffice',
          label: 'Postal Office',
          type: 'text',
        },
        {
          key: 'addressType',
          label: 'Address Type',
          type: 'select',
          options: [
            { value: 'residential', label: 'Residential' },
            { value: 'commercial', label: 'Commercial' },
            { value: 'undeveloped', label: 'Undeveloped' },
          ],
          validators: [Validators.required],
        },
      ],
    },
    {
      label: 'Does the Ward have Balance Owed?',
      control: 'hasBalanceOwed',
      array: 'balanceOwedDetails',
      fields: [
        {
          key: 'balanceOwned',
          label: 'Balance Owed',
          type: 'number',
          maskNumberFormat: true,
          validators: [Validators.required],
        },
        {
          key: 'streetAddress',
          label: 'Street Address',
          type: 'text',
          validators: [Validators.required],
        },
        {
          key: 'state',
          label: 'State',
          default: 'OH',
          type: 'dropdown',
          validators: [Validators.required],
        },
        {
          key: 'city',
          label: 'City',
          type: 'text',
          validators: [Validators.required],
        },
        {
          key: 'zipCode',
          label: 'Zip Code',
          type: 'number',
          validators: [Validators.required],
        },
        {
          key: 'postalOffice',
          label: 'Postal Office',
          type: 'text',
          validators: [Validators.required],
        },
        {
          key: 'addressType',
          label: 'Address Type',
          type: 'select',
          options: [
            { value: 'residential', label: 'Residential' },
            { value: 'commercial', label: 'Commercial' },
            { value: 'undeveloped', label: 'Undeveloped' },
          ],
          validators: [Validators.required],
        },
      ],
    },
    {
      label: 'Does the Ward have any unpaid auto loans?',
      control: 'hasUnpaidAutoLoans',
      array: 'unpaidAutoLoanDetails',
      fields: [
        { key: 'lenderName', label: 'Name of lender', type: 'text' },
        { key: 'year', label: 'Year', type: 'date' },
        { key: 'manufacturer', label: 'Manufacturer', type: 'text' },
        { key: 'amountPaid', label: 'Amount to be paid', type: 'amount' },
      ],
    },
    {
      label: 'Does the Ward have any unpaid medical bills?',
      control: 'hasUnpaidMedicalBills',
      array: 'unpaidMedicalBillDetails',
      fields: [
        { key: 'organizationName', label: 'Name of the Organization', type: 'text', },
        { key: 'balanceAmount', label: 'Balance Amount', type: 'amount', },
      ],
    },
    {
      label: 'Does the Ward have any unpaid credit card bills?',
      control: 'hasUnpaidCreditCardBills',
      array: 'unpaidCreditCardBillDetails',
      fields: [
        { key: 'creditCardName', label: 'Credit card company name', type: 'text', },
        { key: 'creditCardNumber', label: 'Balance Owed', type: 'number', maskNumberFormat: true, },
        { key: 'amountPaid', label: 'Amount to be Paid', type: 'amount', },
      ],
    },
    {
      label: 'Does the Ward have any unpaid utility bills?',
      control: 'hasUnpaidUtilityBills',
      array: 'unpaidUtilityBillDetails',
      fields: [
        { key: 'UtilityName', label: 'Name of the Utility', type: 'text', },
        { key: 'amount', label: 'Amount', type: 'amount', },
      ],
    },
    {
      label: 'Does the Ward have any unpaid personal loans made in writing?',
      control: 'hasUnpaidPersonalLoans',
      array: 'unpaidPersonalLoanDetails',
      fields: [
        { key: 'name', label: 'Name of the person/organization', type: 'text', },
        { key: 'amount', label: 'Amount', type: 'amount', },
      ],
    },
    {
      label: 'Does the Ward owe the IRS back taxes?',
      control: 'owesIRSBackTaxes',
      array: 'irsBackTaxDetails',
      fields: [
        {
          key: 'taxAmount',
          label: ' Tax Amountt',
          type: 'amount',
        }
      ]
    },
    {
      label: 'Does the Ward owe any unpaid court judgments?',
      control: 'hasUnpaidCourtJudgments',
      array: 'unpaidCourtJudgmentDetails',
      fields: [
        { key: 'courtCaseNumber', label: 'Court Case Number', type: 'number',  },
        { key: 'courtName', label: 'Name of the Court', type: 'text', },
        { key: 'amount', label: 'Balance Amount', type: 'amount', },
      ],
    },
    {
      label: 'Are there any lawsuits still pending against the Ward?',
      control: 'hasPendingLawsuits',
      array: 'pendingLawsuitDetails',
      fields: [
        { key: 'courtCaseNumber', label: 'Court Case Number', type: 'number',  },
        { key: 'courtName', label: 'Name of the Court', type: 'text', },
      ]
    },
    {
      label: 'Does the Ward owe any unpaid child support?',
      control: 'hasUnpaidChildSupport',
      array: 'unpaidChildSupportDetails',
      fields: [
        { key: 'amountOwed', label: 'Estimated amount owed', type: 'amount' },
        { key: 'personOwedName', label: 'The Person Owed Name', type: 'text' },
        { key: 'childName', label: "Child's name", type: 'text' }
      ]
    },
    {
      label: 'Does the Ward have any other debt not already mentioned?',
      control: 'hasOtherDebt',
      array: 'otherDebtDetails',
      fields: [
        { key: 'creditorName', label: 'Name of the Creditor', type: 'text' },
        { key: 'balanceAmount', label: 'Balance Amount', type: 'amount' }
      ]
    }
  ];
  constructor(
    private toaster: ToastService,
    public formHelper: GuardSurveyFormService
  ) { }
  ngOnInit(): void {
    // const group: any = {};
    // this.questions.forEach((q) => {
    //   group[q.control] = new FormControl(null);
    //   group[q.array] = new FormArray([]);
    // });
    // this.DataForm = new FormGroup(group);
    this.buildForm();
  }
  buildForm(): void {
    const group: { [key: string]: any } = {};

    this.questions.forEach(question => {
      group[question.control] = new FormControl('');
      group[question.array] = new FormArray([]);
    });

    this.DataForm = new FormGroup(group);
  }
  /**
   * Helper method to safely retrieve a FormArray from the main form group.
   * This is the best practice to avoid type-casting errors in the template.
   */
  public getFormArray(arrayName: string): FormArray {
    return this.DataForm.get(arrayName) as FormArray;
  }
  onQuestionChange(q: any) {
    const arr = this.DataForm.get(q.array) as FormArray;
    const checked = this.DataForm.get(q.control)?.value;
    if (checked) {
      if (arr.length === 0) arr.push(this.createGroup(q));
    } else {
      arr.clear();
    }
  }
  addRow(q: any) {
    (this.DataForm.get(q.array) as FormArray).push(this.createGroup(q));
  }
  removeRow(q: any, i: number) {
    (this.DataForm.get(q.array) as FormArray).removeAt(i);
  }
  createGroup(q: any) {
    const obj: any = {};
    q.fields.forEach((f: any) => {
      obj[f.key] = new FormControl(f.default || '', f.validators || []);
    });
    return new FormGroup(obj);
  }
  // =======================================
  // Form Submission Handler
  // =======================================
  onSubmit() {
    this.isSubmitted = true;
    console.log(this.DataForm.value);
  }
  // =======================================
  // Helper method to get form control by key
  // =======================================
  getField(row: AbstractControl | null, key: string): AbstractControl | null {
    return (row as FormGroup)?.get(key);
  }
  hasRequiredValidator(f: any): boolean {
    if (!f?.validators) return false;
    return f.validators.some((v: any) => v === Validators.required);
  }
  shouldUseMask(f: any): boolean {
    return !!f?.maskNumberFormat;
  }
  getOptions(f: any): any[] {
    return f?.options ?? [];
  }
  isInvalid(control: AbstractControl | null): boolean {
    return !!control && (this.isSubmitted || !!control.touched) && !!control.invalid;
  }


}
