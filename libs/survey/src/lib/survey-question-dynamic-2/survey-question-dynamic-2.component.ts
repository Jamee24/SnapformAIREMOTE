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
    selector: 'app-survey-question-dynamic-two',
    templateUrl: './survey-question-dynamic-2.component.html',
    styleUrls: ['./survey-question-dynamic-2.component.scss'],
    imports: [CommonModule, ReactiveFormsModule],
    standalone: true,
})
export class SurveyQuestionDynamic2Component implements OnInit {
    questionnaireForm!: FormGroup;
    selectedTab: number = 0;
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

    constructor(private http: HttpClient, private fb: FormBuilder) { }

    ngOnInit(): void {
        this.http.get('assets/question-california2.json').subscribe((data: any) => {
            this.questionList = data;
            this.createForm();
        });
    }

    createForm(): void {
        const formControls: { [key: string]: any } = {};
        this.questionList.stages.forEach((stage: any) => {
            stage.questions.forEach((question: any) => {
                if (question.type === 'array') {
                    formControls[question.formArrayName] = this.fb.array([]);
                } else {
                    formControls[question.formControl] = [''];
                }
            });
        });
        this.questionnaireForm = this.fb.group(formControls);
    }

    getFormArray(formArrayName: string): FormArray {
        return this.questionnaireForm.get(formArrayName) as FormArray;
    }

    addDetail(question: any): void {
        const formArray = this.getFormArray(question.formArrayName);
        const group: { [key: string]: any } = {};
        question.details.forEach((detail: any) => {
            group[detail.formControl] = [''];
        });
        formArray.push(this.fb.group(group));
    }

    removeDetail(formArrayName: string, index: number): void {
        this.getFormArray(formArrayName).removeAt(index);
    }
}