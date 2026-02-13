/* eslint-disable @typescript-eslint/no-inferrable-types */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SurveyType } from '../model/constant.config';
import { LoaderService } from '../service/loader.service';
import { IInventorySurveyModel, ISurveyModel, IS3BucketModel } from '../model/api.interface';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
import { FormGroup, FormArray, FormBuilder, Validators, ValidatorFn, ReactiveFormsModule, FormControl } from '@angular/forms';

@Component({
    selector: 'app-survey-question-dynamic',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './survey-question-dynamic.component.html',
    styleUrls: ['./survey-question-dynamic.component.scss'],
})
export class SurveyQuestionDynamicComponent implements OnInit {

    @Input() s3BucketModel = {} as IS3BucketModel;
    @Output() emitStepComplete = new EventEmitter<number>();
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Output() saveChanges = new EventEmitter<any>();
    @Input() activeStep = 0;
    @Input() questionList: any;
    @Input() stepTitle = '';
    @Input() isFromUI = false;
    @Input() surveyModal = {} as ISurveyModel;
    @Input() inventorySurveyModal = {} as IInventorySurveyModel;
    @Input() hasDecendentAssets = false;
    @Input() hasdecedentHeirs = false;
    @Input() isReadOnlyMode = false;
    @Input() values: any;
    @Input() formControls: any;
    

    public surveyType: typeof SurveyType = SurveyType;
    apiUrl: string;
    tenantId: string;
    isDataSaved: boolean;
    toast: any;
    checkedStates: boolean[] = [];
    stages: any[];
    selectedStage: any;
    selectedTab: string = "";
    public decedentForm: FormGroup;

    constructor(
        private router: Router, private loader: LoaderService,
        private toastr: ToastrService,
        private http: HttpClient,
        private fb: FormBuilder
    ) {
        this.isDataSaved = false;
        this.apiUrl = "";
        this.tenantId = "";
        this.decedentForm = this.fb.group({});
        this.stages = [];
        
        this.selectedTab = "";
    }

    ngOnInit(): void {
        this.stages = this.questionList.stages;
        this.selectedStage = this.stages[0];
        this.selectedTab = 'Heir';
        // Build the form structure dynamically with validators
        const group: { [key: string]: any } = {};
        this.decedentForm = this.fb.group({});

        this.stages.forEach(stage => {
            stage.forms.forEach((form:any) => {
                form.questions.forEach((q:any) => {

                    // 1️⃣ Main question control (Yes/No, radio, etc.)
                    if (q.formControl && !this.decedentForm.contains(q.formControl)) {
                        this.decedentForm.addControl(
                            q.formControl,
                            new FormControl(null)
                        );
                    }

                    // 2️⃣ FormArray (repeatable sections)
                    if (q.formArrayName && !this.decedentForm.contains(q.formArrayName)) {
                        this.decedentForm.addControl(
                            q.formArrayName,
                            this.fb.array([])
                        );
                    }

                    // 3️⃣ SINGLE-VALUE DETAILS (THIS WAS MISSING ❗)
                    if (!q.formArrayName && q.details?.length) {
                        q.details.forEach((d: any) => {
                            if (!this.decedentForm.contains(d.formControl)) {
                                this.decedentForm.addControl(
                                    d.formControl,
                                    new FormControl(
                                        null,
                                        this.parseValidators(d.validators)
                                    )
                                );
                            }
                        });
                    }

                });
            });
        });

    }

    /**
     * Patch values from decedentAssets into the dynamic form.
     */
    patchDecedentAssetValues(decedentAssets: any) {
        if (!decedentAssets) return;
        this.questionList.forEach((q:any) => {
            if (q.formArrayName != "") {
                if (q.formArrayName && Array.isArray(this.values[q.formArrayName])) {
                    const formArray = this.decedentForm.get(q.formArrayName) as FormArray;
                    formArray.clear();
                    this.values[q.formArrayName].forEach((item: any) => {
                        const group: { [key: string]: any } = {};
                        q.details.forEach((detail: any) => {
                            if (detail.type === 'date') {
                                group[detail.formControl] = [this.formatDateForInput(item[detail.formControl])];
                            } else {
                                group[detail.formControl] = [item[detail.formControl] ?? ''];
                            }
                        });
                        formArray.push(this.fb.group(group));
                    });
                    if (q.formControl) {
                        this.decedentForm.get(q.formControl)?.setValue(true);
                    }
                } else if (q.formControl && this.values[q.formControl] !== undefined) {
                    // Handle single date field
                    if (q.details && q.details.length === 1 && q.details[0].type === 'date') {
                        this.decedentForm.get(q.formControl)?.setValue(this.formatDateForInput(this.values[q.formControl]));
                    } else {
                        this.decedentForm.get(q.formControl)?.setValue(this.values[q.formControl]);
                    }
                }
            }
            else {
                this.decedentForm.get(q.formControl)?.setValue(this.values[q.formControl]);
            }
        });
    }

    // Helper to map JSON validator strings to Angular ValidatorFns
    private parseValidators(validators: string[] = []): ValidatorFn[] {
        return (validators || [])
            .map(v => {
                if (v === 'required') return Validators.required;
                if (v.startsWith('minLength:')) return Validators.minLength(Number(v.split(':')[1]));
                if (v.startsWith('maxLength:')) return Validators.maxLength(Number(v.split(':')[1]));
                if (v.startsWith('pattern:')) return Validators.pattern(v.split(':')[1]);
                return null;
            })
            .filter((v): v is ValidatorFn => !!v);
    }

    getFormArrayControls(formArrayName: string) {
        const formArray = this.decedentForm.get(formArrayName);
        return formArray && formArray instanceof FormArray ? formArray.controls : [];
    }

    onRadioChange(q: any, opt: string): void {
        // Only add a row if "Yes" is selected, the question has a formArrayName, and the array is empty
        if (opt === 'Yes' && q.formArrayName) {
            const formArray = this.decedentForm.get(q.formArrayName);
            if (formArray instanceof FormArray && formArray.length === 0) {
                this.addFormArrayRow(q.formArrayName);
            }
        }
    }

    getChunkedDetails(details: any[], chunkSize: number): any[][] {
        const result = [];
        for (let i = 0; i < details.length; i += chunkSize) {
            result.push(details.slice(i, i + chunkSize));
        }
        return result;
    }

    allowOnlyNumeric(event: KeyboardEvent): void {
        const allowedKeys = [
            'Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'
        ];
        const isNumber = /^[0-9]$/.test(event.key);
        const isDot = event.key === '.';
        const input = (event.target as HTMLInputElement).value;

        if (allowedKeys.includes(event.key)) return;
        if (isDot) {
            if (input === '' || input.includes('.')) {
                event.preventDefault();
                return;
            }
            return;
        }
        if (!isNumber) {
            event.preventDefault();
        }
    }


    validateOnlyNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false;
        }
        return true;
    }

    addFormArrayRow(formArrayName: string): void {

        const question = this.findQuestionByFormArrayName(formArrayName);

        if (!question) {
            console.error(`❌ Question not found for FormArray: ${formArrayName}`);
            return;
        }

        if (!question.details || !question.details.length) {
            console.error(
                `❌ No details defined for FormArray question: ${formArrayName}`
            );
            return;
        }

        const formArray = this.decedentForm.get(formArrayName) as FormArray;

        if (!formArray) {
            console.error(`❌ FormArray not found in FormGroup: ${formArrayName}`);
            return;
        }

        const group: any = {};

        question.details.forEach((detail: any) => {

            const defaultValue =
                detail.type === 'checkbox'
                    ? false
                    : detail.type === 'number'
                        ? null
                        : '';

            group[detail.formControl] = [
                defaultValue,
                this.parseValidators(detail.validators)
            ];
        });

        formArray.push(this.fb.group(group));

        console.log(`✅ Row added to FormArray: ${formArrayName}`);
    }



    trackByIndex(index: number, obj: any): any {
        return index;
    }
    trackByIndex2(index: number, obj: any): any {
        return index;
    }

    trackByIndex3(index: number, obj: any): any {
        return index;
    }

    private formatDateForInput(dateValue: any): string {
        if (!dateValue) return '';
        // If already in YYYY-MM-DD, return as is
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return dateValue;
        // Try to parse and format
        const d = new Date(dateValue);
        if (isNaN(d.getTime())) return '';
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        return `${d.getFullYear()}-${month}-${day}`;
    }

    removeFormArrayRow(formArrayName: string, index: number): void {
        const formArray = this.decedentForm.get(formArrayName) as FormArray | null;
        if (formArray && formArray.length > index) {
            formArray.removeAt(index);
        }
    }

    saveChangesAsset(): void {
        this.decedentForm.markAllAsTouched();
        if (this.decedentForm.valid) {
            const formData = this.decedentForm.value;
            this.saveChanges.emit(formData); // <-- Emit the form data
        } else {
            // Optionally show a message or scroll to the first error
        }
    }

    private findQuestionByFormArrayName(formArrayName: string): any {
        for (const stage of this.stages) {
            for (const form of stage.forms) {
                const q = form.questions.find(
                    (question: any) => question.formArrayName === formArrayName
                );
                if (q) return q;
            }
        }
        return null;
    }
    getUniqueTabs(forms: any[]): string[] {
        return [...new Set(forms.map(f => f.tabName))];
    }

    chunkDetails(details: any[], size: number): any[][] {
        const chunks: any[][] = [];
        if (!details) return chunks;

        for (let i = 0; i < details.length; i += size) {
            chunks.push(details.slice(i, i + size));
        }
        return chunks;
    }

    trackByRow(index: number) {
        return index;
    }

    trackByDetail(index: number, d: any) {
        return d.formControl;
    }

    trackByQuestion(index: number, q: any) {
        return q.formControl;
    }
}