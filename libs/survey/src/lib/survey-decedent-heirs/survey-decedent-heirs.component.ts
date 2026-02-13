/* eslint-disable @typescript-eslint/no-explicit-any */
import { Component, Input, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators, FormArray } from '@angular/forms';
import { AccountingSurvey, DropDownClass, ICustodianDetailsModel, IInventorySurveyModel, IStepperModel, ISurverySpouseDetailsModel, ISurveyDecedentHeirModel, ISurveyModel, ISurveySpouseChildernModel, WaiverOfNoticeDetail } from '../model/api.interface';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { ZipcodeValidators } from '../directives/zipcode.validators';
import { NumericDirective } from '../directives/numeric.directive';
import { SAVE_ACCOUTNING_SURVERY, SAVE_INVENTORY_SURVERY, SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { SurveyService } from '../service/survey.service';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';
import { LoaderService } from '../service/loader.service';
import { QuestionAttemptedService } from '../service/question-attempted.service';
import { SearchableDropdownComponent } from '../searchable-dropdown/searchable-dropdown.component';
import { GenericService } from '../service/generic.services';
import { SurveyEventService } from '../service/survey-event.service';

@Component({
    selector: 'app-survey-decedent-heirs',
    standalone: true,
    imports: [CommonModule, FormsModule, MatDatepickerModule, ReactiveFormsModule, SearchableDropdownComponent, NumericDirective],
    templateUrl: './survey-decedent-heirs.component.html',
    styleUrls: ['./survey-decedent-heirs.component.scss'],
})
export class SurveyDecedentHeirsComponent implements OnInit {

    isQuestionTwoAttempted = false;
    countyList: OptionList[] = [];
    fatherMotherListInChildrenList: ISurveySpouseChildernModel[];
    matterName: string;
    isSubmitted: boolean;
    apiUrl!: string;
    @Input() steps: IStepperModel[] = [];
    @Input() isReadOnlyMode = false;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Output() navigateToNext = new EventEmitter<string>();
    @Input() activeStep = 0;
    @Input() stepTitle = '';
    @Input() surveyModal = {} as ISurveyModel;
    @Input() inventorySurveyModal = {} as IInventorySurveyModel;
    @Input() accoutningSurveyModal = {} as AccountingSurvey;
    @Input() hasDecendentAssets = false;
    @Input() hasdecedentHeirs = false;
    @Output() emitStepComplete = new EventEmitter<number>();
    custodian!: FormGroup
    decedentHiers!: FormGroup
    spouseInfoData: ISurveyDecedentHeirModel = new ISurveyDecedentHeirModel();
    isDataSaved: boolean;
    isFormValid: boolean;
    maxDate: Date;
    toast!: { message: string; title: string; type: string; ic: IndividualConfig<any>; };
    tenantId: string;
    showDeceasedCheckbox = false;
    showChildOfSpouseCheckbox = false;
    childrenList: DropDownClass[];
    parentList: DropDownClass[];
    nonFamilyMemebers: ISurveySpouseChildernModel[];
    isContactDisabled: boolean;
    phoneNumberError: boolean[];
    phoneNumberErrorNonFamily: boolean[];
    dateOfBirthError: boolean[];
    dateOfBirthErrorNonFamily: boolean[];
    childrensDuplicate: ISurveySpouseChildernModel[];
    nonFamilyMembers!: FormArray;
    oldSpouseData: ISurverySpouseDetailsModel[] = [];

    parentListDuplicateForAllChildren: DropDownClass[] = [];
    childrenDataDuplicate: ISurveySpouseChildernModel[] = [];
    custodianDataDuplicate: any[] = [];

    constructor(private $fb: FormBuilder, private toastr: ToastrService, private surveyService: SurveyService, private loader: LoaderService, private _questionAttempted: QuestionAttemptedService
        , private _genericService: GenericService, private _dateUtils: DateUtilsService, private surveyEventService: SurveyEventService) {
        this.childrensDuplicate = [];
        this.parentList = [];
        this.dateOfBirthError = [];
        this.dateOfBirthErrorNonFamily = [];
        this.phoneNumberError = [];
        this.phoneNumberErrorNonFamily = [];
        this.childrenList = [];
        this.isDataSaved = false;
        this.isFormValid = true;
        this.maxDate = new Date();
        this.tenantId = '';
        this.isSubmitted = false;
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        this.matterName = localStorage.getItem('matterName2') != null ? localStorage.getItem('matterName2')! : "";
        this.nonFamilyMemebers = [];
        this.isContactDisabled = false;
        this.fatherMotherListInChildrenList = [];
    }


    ngOnInit(): void {

        this.migrateWaiverOfNoticeData();
        this.countyNameDropDown();
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
        this.gettingValueForFatherMother();
        this.initdecendentHiersForm();
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.checkingForMatterStage();
        this.checkForSecondQuestion();
    }

    initdecendentHiersForm() {
        this.decedentHiers = this.$fb.group({
            isMarried: [false],
            spouseDetails: this.$fb.array([]),
            anyChildren: [''],
            anyNonFamilyMember: [''],
            childrens: this.$fb.array([]),
            anyCustodian: [false],
            custodians: this.$fb.array([]),
        });


        this.migratingDataForMotherAndFather();
        this.populateSpouseDetails();
        this.updateSpouseDetails();

        this.populateChildernsDetails();

        this.selectingNonFamilyMember();
        this.updateChildernDetails();
        this.addingDataInParents();
        this.updateChildernDetails();

        this.populateCustodianDetails();
        this.updateCustodianDetails();
        this.addCustomerChildName();

        this.updateNonFamilyMembersDetails();



        this.childernsDetailsForm.controls.forEach((x: any, index: number) => {
            this.onRelationshipChangeLoad(index);
            this.onIsMinorLoad(index);
        });

        this.nonFamilyMembersDetails.controls.forEach((x: any, index: number) => {
            this.onIsMinorLoad(index);
        });


    }

    applyMask(event: any, index: number): void {
        let inputValue = this.childernsDetailsForm.controls[index].get('phoneNo')?.value;

        // Check if the event corresponds to a backspace key press
        if (event.inputType === 'deleteContentBackward') {
            // Remove all non-numeric characters
            inputValue = inputValue.replace(/\D/g, '');
            // Remove the last character from the input value
            inputValue = inputValue.slice(0, -1);
        } else {
            // Remove all non-numeric characters
            inputValue = inputValue.replace(/\D/g, '');

            // Format the phone number
            let formattedValue = '';
            if (inputValue.length > 0) {
                // Ensure the area code is surrounded by parentheses
                formattedValue += '(' + inputValue.substring(0, 3);
                // Add the first hyphen if there are digits following the area code
                if (inputValue.length > 3) {
                    formattedValue += ')' + '-' + inputValue.substring(3, 6);
                }
                // Add the second hyphen if there are more digits following the first hyphen
                if (inputValue.length > 6) {
                    formattedValue += '-' + inputValue.substring(6);
                }
            }

            // Update the value in the form control
            this.childernsDetailsForm.controls[index].get('phoneNo')?.setValue(formattedValue);
        }
    }

    applyMaskNonFamily(event: any, index: number): void {
        let inputValue = this.nonFamilyMembersDetails.controls[index].get('phoneNo')?.value;

        // Check if the event corresponds to a backspace key press
        if (event.inputType === 'deleteContentBackward') {
            // Remove all non-numeric characters
            inputValue = inputValue.replace(/\D/g, '');
            // Remove the last character from the input value
            inputValue = inputValue.slice(0, -1);
        } else {
            // Remove all non-numeric characters
            inputValue = inputValue.replace(/\D/g, '');

            // Format the phone number
            let formattedValue = '';
            if (inputValue.length > 0) {
                // Ensure the area code is surrounded by parentheses
                formattedValue += '(' + inputValue.substring(0, 3);
                // Add the first hyphen if there are digits following the area code
                if (inputValue.length > 3) {
                    formattedValue += ')' + '-' + inputValue.substring(3, 6);
                }
                // Add the second hyphen if there are more digits following the first hyphen
                if (inputValue.length > 6) {
                    formattedValue += '-' + inputValue.substring(6);
                }
            }

            // Update the value in the form control
            this.nonFamilyMembersDetails.controls[index].get('phoneNo')?.setValue(formattedValue);
        }
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
        }
    }

    applyMaskCustodian(event: any, index: number): void {
        let inputValue = event.target.value.replace(/\D/g, '');
        if (inputValue.length <= 10) {
            inputValue = inputValue.replace(/(\d{3})(\d{0,3})(\d{0,4})/, '($1)-$2-$3');
            this.custodianDetailsForm.controls[index].get('phoneNumber')?.setValue(inputValue);
        }
    }

    /////////////////SpouseDetails///////////////////////
    get spouseDetailsForm() {
        return this.decedentHiers.get('spouseDetails') as FormArray;
    }

    private populateCustodianDetails() {
        this.spouseInfoData.custodians.map(spouse => this.createCustodianFormGroup(spouse))
        const formArray = this.decedentHiers.get('custodians') as FormArray;
        this.decedentHiers.setControl('custodians', formArray);
    }

    updateCustodianDetails() {
        this.decedentHiers.controls['anyCustodian'].setValue(this.surveyModal.decedentHeir.anyCustodian);
        const custodianArray = this.surveyModal.decedentHeir.custodians.map((custodian: ICustodianDetailsModel) => this.$fb.group({
            custodianName: custodian.custodianName,
            city: custodian.city,
            state: custodian.state,
            country: custodian.country,
            zipCode: custodian.zipCode,
            streetAddress1: custodian.streetAddress1,
            streetAddress2: custodian.streetAddress2,
            phoneNumber: custodian.phoneNumber,
            childrenName: custodian.childrenName,
            county: [custodian.county],
            relationship: [custodian.relationship],
        }));

        this.decedentHiers.setControl('custodians', this.$fb.array(custodianArray));

        this.custodianDetailsForm.controls.forEach((control) => {
            control.get("custodianName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            control.get("phoneNumber")?.addValidators(Validators.required);
            control.get("childrenName")?.addValidators(Validators.required);
            // control.get("county")?.addValidators(Validators.required);
        });
    }


    updateCustodianDetailsEdit() {
        const custodianArray = this.custodianDataDuplicate.map((custodian: ICustodianDetailsModel) => this.$fb.group({
            custodianName: custodian.custodianName,
            city: custodian.city,
            state: custodian.state,
            country: custodian.country,
            zipCode: custodian.zipCode,
            streetAddress1: custodian.streetAddress1,
            streetAddress2: custodian.streetAddress2,
            phoneNumber: custodian.phoneNumber,
            childrenName: custodian.childrenName,
            county: [custodian.county],
            relationship: [custodian.relationship],
        }));

        this.decedentHiers.setControl('custodians', this.$fb.array(custodianArray));

        this.custodianDetailsForm.controls.forEach((control) => {
            control.get("custodianName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            control.get("phoneNumber")?.addValidators(Validators.required);
            control.get("childrenName")?.addValidators(Validators.required);
            // control.get("county")?.addValidators(Validators.required);
        });
    }
    private populateSpouseDetails() {


        this.spouseInfoData.spouseDetails.map(spouse => this.createSpouseFormGroup(spouse));
        const formArray = this.decedentHiers.get('spouseDetails') as FormArray;
        this.decedentHiers.setControl('spouseDetails', formArray);

    }

    private createSpouseFormGroup(spouse: ISurverySpouseDetailsModel): FormGroup {
        return this.$fb.group({
            addressType: [spouse.addressType],
            city: [spouse.city],
            country: [spouse.country],
            isPrimary: [spouse.isPrimary],
            spouseName: [spouse.spouseName],
            state: [spouse.state],
            zipCode: [spouse.zipCode],
            streetAddress2: [spouse.streetAddress2],
            isDeceased: [spouse.isDeceased],
            dateOfDeath: [spouse.dateOfDeath],
            county: [spouse.county],
        });
    }

    private createCustodianFormGroup(custodian: ICustodianDetailsModel): FormGroup {
        return this.$fb.group({
            addressType: [custodian.addressType],
            city: [custodian.city, [Validators.required]],
            country: ['US'],
            isPrimary: [custodian.isPrimary],
            custodianName: [custodian.custodianName, [Validators.required]],
            state: ['OH'],
            zipCode: [custodian.zipCode, [ZipcodeValidators.zipcode(true)]],
            streetAddress2: [custodian.streetAddress2],
            phoneNumber: [custodian.phoneNumber],
            relationship: [custodian.relationship],
            streetAddress1: [custodian.streetAddress1, [Validators.required]],
            childrenName: [custodian.childrenName, [Validators.required]],
            county: [custodian.county],
        });
    }

    private createSpouseFormGroupNew(spouse: ISurverySpouseDetailsModel): FormGroup {
        return this.$fb.group({
            addressType: [spouse.addressType],
            city: [spouse.city, [Validators.required]],
            country: ['US'],
            isPrimary: [spouse.isPrimary],
            spouseName: [spouse.spouseName, [Validators.required]],
            state: ['OH'],
            zipCode: [spouse.zipCode, [ZipcodeValidators.zipcode(true)]],
            streetAddress2: [spouse.streetAddress2],
            streetAddress1: [spouse.streetAddress1, [Validators.required]],
            isDeceased: [spouse.isDeceased],
            dateOfDeath: [spouse.dateOfDeath],
            county: [spouse.county],
        });
    }


    addSpouseDetailsData1() {
        this.spouseDetailsForm.push(this.createSpouseFormGroupNew(new ISurverySpouseDetailsModel()));

        this.spouseDetailsForm.controls.forEach((control) => {
            control.get("spouseName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            //control.get("isChildOfSpouse")?.addValidators(Validators.required);
            // control.get("county")?.addValidators(Validators.required);
        });
    }

    addSpouseDetailsData() {
        this.spouseDetailsForm.push(this.createSpouseFormGroupNew(new ISurverySpouseDetailsModel()));

        this.spouseDetailsForm.controls.forEach((control) => {
            control.get("spouseName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            //control.get("isChildOfSpouse")?.addValidators(Validators.required);
            // control.get("county")?.addValidators(Validators.required);
        });
    }

    removeSpouseDetails(index: number) {
        this.spouseDetailsForm.removeAt(index);

        this.spouseDetailsForm.controls.forEach((control) => {
            control.get("spouseName")?.clearValidators;
            control.get("streetAddress1")?.clearValidators;
            control.get("country")?.clearValidators;
            control.get("city")?.clearValidators;
            control.get("state")?.clearValidators;
            control.get("zipCode")?.clearValidators;
            control.get("phoneNo")?.clearValidators;
            //control.get("dateOfBirth")?.clearValidators;
            control.get("isDeceased")?.clearValidators;
            control.get("isChildOfSpouse")?.clearValidators;
            control.get("dateOfDeath")?.clearValidators;
            // control.get("county")?.clearValidators;
        });
    }
    updateSpouseDetails() {
        if (this.surveyModal.decedentHeir == null) {
            this.surveyModal.decedentHeir = new ISurveyDecedentHeirModel();
            this.surveyModal.decedentHeir.isMarried = null;
            this.remove('spouseDetails', 'isMarried');
            this.decedentHiers.setControl('spouseDetails', this.$fb.array([]));
            this.decedentHiers.get('isMarried')?.setValue(null);
            this.decedentHiers.updateValueAndValidity();

        }
        else {
            if (this.surveyModal.decedentHeir.spouseDetails != null)
                this.oldSpouseData = structuredClone(this.surveyModal.decedentHeir.spouseDetails);
            this.decedentHiers.controls['isMarried'].setValue(this.surveyModal.decedentHeir.isMarried);
            const spouseArray = this.surveyModal.decedentHeir.spouseDetails?.map((spouse: any) => this.$fb.group({
                addressType: [spouse.addressType],
                city: [spouse.city, [Validators.required]],
                country: [spouse.country],
                isPrimary: [spouse.isPrimary],
                spouseName: [spouse.spouseName, [Validators.required]],
                state: [spouse.state],
                zipCode: [spouse.zipCode, [ZipcodeValidators.zipcode(true)]],
                streetAddress1: [spouse.streetAddress1, [Validators.required]],
                streetAddress2: [spouse.streetAddress2],
                isDeceased: [spouse.isDeceased],
                dateOfDeath: spouse.isDeceased ? [spouse.dateOfDeath, [Validators.required]] : [spouse.dateOfDeath],
                county: [spouse.county],
            }));
            this.decedentHiers.setControl('spouseDetails', this.$fb.array(spouseArray));


            this.spouseDetailsForm.controls.forEach((control) => {
                control.get("spouseName")?.addValidators(Validators.required);
                control.get("streetAddress1")?.addValidators(Validators.required);
                control.get("city")?.addValidators(Validators.required);
                control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            });
        }
    }

    ////////////////End Spouse Details///////////////////


    ///////////////  Start Children Data ////////////////

    get childernsDetailsForm() {
        return this.decedentHiers.get('childrens') as FormArray
    }

    get nonFamilyMembersDetails() {
        return this.decedentHiers.get('nonFamilyMembers') as FormArray
    }

    get custodianDetailsForm() {
        return this.decedentHiers.get('custodians') as FormArray
    }

    private populateChildernsDetails() {
        this.spouseInfoData.childrens.map(childern => this.createChildernsFormGroup(childern))
        const formArray = this.decedentHiers.get('spouseDetails') as FormArray;
        this.decedentHiers.setControl('spouseDetails', formArray);
    }

    private createChildernsFormGroup(childern: ISurveySpouseChildernModel): FormGroup {
        return this.$fb.group({
            childrenName: [childern.childrenName, [Validators.required]],
            phoneNo: [childern.phoneNo],
            dateOfBirth: [childern.dateOfBirth],
            isDeceased: [childern.isDeceased],
            isChildOfSpouse: [childern.isChildOfSpouse],
            isMinor: [childern.isMinor],
            streetAddress1: [childern.streetAddress1, [Validators.required]],
            streetAddress2: [childern.streetAddress2],
            state: [childern.state, [Validators.required]],
            country: [childern.country, [Validators.required]],
            zipCode: [childern.zipCode, [ZipcodeValidators.zipcode(true)]],
            city: [childern.city, [Validators.required]],
            addressType: [childern.addressType],
            isPrimary: [childern.isPrimary],
            isBenefiaciary: [childern.isBenefiaciary],
            otherRelationship: [childern.otherRelationship],
            isFamilyMember: [childern.isFamilyMember],
            relationship: [childern.relationship],
            parent: [childern.parent, [Validators.required]],
            county: [childern.county],
            isCharitableTrust: [childern.isCharitableTrust],
            openingSurveyWaiver: [childern?.openingSurveyWaiver],
            inventorySurveyWaiver: [childern?.inventorySurveyWaiver],
            accountingSurveyWaiver: [childern?.accountingSurveyWaiver],
        });
    }

    private createChildernsFormGroupNew(childern: ISurveySpouseChildernModel): FormGroup {
        return this.$fb.group({
            childrenName: [childern.childrenName, [Validators.required]],
            phoneNo: [childern.phoneNo],
            dateOfBirth: [childern.dateOfBirth],
            isDeceased: [childern.isDeceased],
            isChildOfSpouse: [childern.isChildOfSpouse],
            isMinor: [childern.isMinor],
            streetAddress1: [childern.streetAddress1, [Validators.required]],
            streetAddress2: [childern.streetAddress2],
            state: [childern.state ? childern.state : 'OH', [Validators.required]],
            country: ['US'],
            zipCode: [childern.zipCode, [ZipcodeValidators.zipcode(true)]],
            city: [childern.city, [Validators.required]],
            addressType: [childern.addressType],
            isPrimary: [childern.isPrimary],
            isBenefiaciary: [childern.isBenefiaciary],
            otherRelationship: [childern.otherRelationship],
            isFamilyMember: [childern.isFamilyMember],
            relationship: [childern.relationship, [Validators.required]],
            parent: [childern.parent, [Validators.required]],
            county: [childern.county],
            isCharitableTrust: [childern.isCharitableTrust],
            openingSurveyWaiver: [childern?.openingSurveyWaiver],
            inventorySurveyWaiver: [childern?.inventorySurveyWaiver],
            accountingSurveyWaiver: [childern?.accountingSurveyWaiver],
        });
    }


    private createChildernsFormGroupNewForNonFamilyMember(childern: ISurveySpouseChildernModel): FormGroup {
        return this.$fb.group({
            childrenName: [childern.childrenName, [Validators.required]],
            phoneNo: [childern.phoneNo],
            dateOfBirth: [childern.dateOfBirth],
            isDeceased: [childern.isDeceased],
            isChildOfSpouse: [childern.isChildOfSpouse],
            isMinor: [childern.isMinor],
            streetAddress1: [childern.streetAddress1, [Validators.required]],
            streetAddress2: [childern.streetAddress2],
            state: [childern.state ? childern.state : 'OH', [Validators.required]],
            country: ['US'],
            zipCode: [childern.zipCode, [ZipcodeValidators.zipcode(true)]],
            city: [childern.city, [Validators.required]],
            addressType: [childern.addressType],
            isPrimary: [childern.isPrimary],
            isBenefiaciary: [childern.isBenefiaciary],
            otherRelationship: childern.relationship == "Other" ? [childern.otherRelationship, [Validators.required]] : [childern.otherRelationship],
            isFamilyMember: [childern.isFamilyMember],
            relationship: [childern.relationship, [Validators.required]],
            parent: [childern.parent],
            county: [childern.county],
            isCharitableTrust: [childern.isCharitableTrust],
            openingSurveyWaiver: [childern?.openingSurveyWaiver],
            inventorySurveyWaiver: [childern?.inventorySurveyWaiver],
            accountingSurveyWaiver: [childern?.accountingSurveyWaiver],
        });
    }

    addCustodianData() {
        this.custodianDetailsForm.push(this.createCustodianFormGroup(new ICustodianDetailsModel()));
        this.custodianDetailsForm.controls.forEach((control) => {
            control.get("custodianName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            control.get("phoneNumber")?.addValidators(Validators.required);
            control.get("childrenName")?.addValidators(Validators.required);
            control.get("relationship")
            // control.get("county")?.addValidators(Validators.required);
        });
    }

    addchildrenDetailsData(isFamilyMember: boolean) {
        this.isQuestionTwoAttempted = true;

        // Clear Question 4 (non-family members) data when Question 2 is selected
        this.decedentHiers.controls['anyNonFamilyMember'].setValue(false);
        const nonFamilyMembersArray = this.decedentHiers.get('nonFamilyMembers') as FormArray;
        while (nonFamilyMembersArray.length > 0) {
            nonFamilyMembersArray.removeAt(0);
        }
        this.childernsDetailsForm.push(this.createChildernsFormGroupNew(new ISurveySpouseChildernModel()));
        this.childernsDetailsForm.controls.forEach((control) => {

            control.get("childrenName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            //control.get("dateOfBirth")?.addValidators(Validators.required);
            control.get("relationship")?.addValidators(Validators.required)
            control.get("parent")?.addValidators(Validators.required)
            // control.get("county")?.addValidators(Validators.required)
            control.get("isFamilyMember")?.setValue(isFamilyMember);
        });
        const customEvent = new CustomEvent('changeCount', {
            detail: {
                selectedRoute: 'opening-heirs',
                count: 4
            }
        });
        window.dispatchEvent(customEvent);
    }


    removeCustodianDetails(index: number, event: any) {
        event?.preventDefault();
        this.custodianDetailsForm.removeAt(index);
        this.custodianDetailsForm.controls.forEach((control) => {
            control.get("custodianName")?.clearValidators;
            control.get("streetAddress1")?.clearValidators;
            control.get("country")?.clearValidators;
            control.get("city")?.clearValidators;
            control.get("state")?.clearValidators;
            control.get("zipCode")?.clearValidators;
            control.get("phoneNumber")?.clearValidators;
            control.get("childrenName")?.clearValidators;
            // control.get("county")?.clearValidators;
        });
        //this.addingDataInParents();
    }

    removechildernDetails(index: number, event: any) {
        event?.preventDefault();
        const data = this.childernsDetailsForm.controls[index].get('isMinor')?.value;
        const childrenName = this.childernsDetailsForm.controls[index].get('childrenName')?.value;

        if (!data) {
            const index = this.parentList.findIndex(x => x.optionName == childrenName);
            if (index != -1)
                this.parentList.splice(index, 1);
        }
        else {
            const index = this.childrenList.findIndex(x => x.optionName == childrenName);
            if (index != -1)
                this.childrenList.splice(index, 1);
        }


        this.childernsDetailsForm.controls.forEach((x: any) => {
            if (x.get('parent')?.value == childrenName) {
                x.get('parent')?.setValue(null);
                x.get('parent')?.addValidators(Validators.required);
            }
        })


        this.childernsDetailsForm.removeAt(index);
        this.childernsDetailsForm.controls.forEach((control) => {
            control.get("childrenName")?.clearValidators;
            control.get("streetAddress1")?.clearValidators;
            control.get("country")?.clearValidators;
            control.get("city")?.clearValidators;
            control.get("state")?.clearValidators;
            control.get("zipCode")?.clearValidators;
            control.get("phoneNo")?.clearValidators;
            control.get("dateOfBirth")?.clearValidators;
            control.get("isDeceased")?.clearValidators;
            control.get("isChildOfSpouse")?.clearValidators;
            control.get("relationship")?.clearValidators;
            control.get("parent")?.clearValidators;
            // control.get("county")?.clearValidators;
        });

        this.childernsDetailsForm.controls.forEach((x: any, index: number) => {
            this.onRelationshipChangeLoad(index);
            this.onIsMinorLoad(index);
        });
    }

    updateChildernDetails() {
        this.decedentHiers.controls['anyChildren'].setValue(this.surveyModal.decedentHeir.anyChildren);
        const childArray = this.childrensDuplicate?.map((childern: any) => this.$fb.group({
            childrenName: [childern.childrenName, [Validators.required]],
            phoneNo: [childern.phoneNo],
            dateOfBirth: [childern.dateOfBirth],
            isDeceased: [childern.isDeceased],
            isChildOfSpouse: [childern.isChildOfSpouse],
            isMinor: [childern.isMinor],
            streetAddress1: [childern.streetAddress1, [Validators.required]],
            streetAddress2: [childern.streetAddress2],
            state: [childern.state, [Validators.required]],
            country: [childern.country, [Validators.required]],
            zipCode: [childern.zipCode, [ZipcodeValidators.zipcode(true)]],
            city: [childern.city, [Validators.required]],
            addressType: [childern.addressType],
            isPrimary: [childern.isPrimary],
            isBenefiaciary: [childern.isBenefiaciary],
            isFamilyMember: [childern.isFamilyMember],
            relationship: [childern.relationship],
            parent: [childern.parent],
            county: [childern.county],
            otherRelationship: [childern.otherRelationship],
            openingSurveyWaiver: [childern?.openingSurveyWaiver],
            inventorySurveyWaiver: [childern?.inventorySurveyWaiver],
            accountingSurveyWaiver: [childern?.accountingSurveyWaiver],

        }));

        this.decedentHiers.setControl('childrens', this.$fb.array(childArray));

        this.childernsDetailsForm.controls.forEach((control) => {
            control.get("otherRelationship")?.removeValidators(Validators.required)
            control.get("childrenName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            control.get("isDeceased")?.addValidators(Validators.required);
            //control.get("isChildOfSpouse")?.addValidators(Validators.required);
            control.get("relationship")?.addValidators(Validators.required);
            control.get("parent")?.addValidators(Validators.required);
        });

        const nonFamilyMembersData = (this.surveyModal.decedentHeir?.childrens || []).filter(child => child.isFamilyMember === false);
        const nonFamilyMembersFormArray = this.$fb.array(nonFamilyMembersData.length > 0 ? nonFamilyMembersData.map(child => this.createChildernsFormGroupNewForNonFamilyMember(child)) : []);

        this.decedentHiers.addControl('nonFamilyMembers', nonFamilyMembersFormArray);

        // Initialize childrens with decedentHeirs.children whose isFamilyMember is null or true
        const childrensData = (this.surveyModal.decedentHeir?.childrens || []).filter(child => (child.isFamilyMember === null || child.isFamilyMember === true) && (child.relationship !== "Surviving Spouse" && child.relationship !== "Mother" && child.relationship !== "Father" && child.relationship !== "Non-Family Member" && child.relationship !== "Non Family Member" && child.relationship !== "Other Family Member" && !child.isCharitableTrust));
        this.childrenDataDuplicate = childrensData;
        const childrensFormArray = this.$fb.array(childrensData.length > 0 ? childrensData.map(child => this.createChildernsFormGroupNew(child)) : []);

        this.decedentHiers.setControl('childrens', childrensFormArray);
    }

    updateNonFamilyMembersDetails() {
        this.decedentHiers.controls['anyNonFamilyMember'].setValue(this.surveyModal.decedentHeir.anyNonFamilyMember);
        const nonFamilyMembersArray = this.filterNonFamilyMembers();
        this.decedentHiers.setControl('nonFamilyMembers', this.$fb.array(nonFamilyMembersArray));

        this.nonFamilyMembersDetails.controls.forEach((control) => {
            control.get("childrenName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            // control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            // control.get("dateOfBirth")?.addValidators(Validators.required);
            // control.get("isDeceased")?.addValidators(Validators.required);
            // control.get("isChildOfSpouse")?.addValidators(Validators.required);
            control.get("relationship")?.addValidators(Validators.required);
            if (control.get("relationship")?.value == "Other") {
                control.get("otherRelationship")?.addValidators(Validators.required);
            }
            //control.get("parent")?.addValidators(Validators.required);
            // control.get("county")?.addValidators(Validators.required);
        });
    }


    //////////////  End Childern Data //////////////////



    goToPrevStep(): void {
        this.emitStepChange.emit(this.activeStep - 1);
        const customEvent = new CustomEvent('navigateBack', {
            detail: {
                selectedRoute: 'opening-heirs',
                isNavigateToBack: true
            }
        });
        window.dispatchEvent(customEvent);
    }

    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }

    goToNextStep(): void {
        this.saveOpeningSurveyByFetch();
    }

    goToNextStep2(): void {
        this.emitStepChange.emit(this.activeStep + 1);
    }

    async saveOpeningSurveyByFetch() {

        this.isSubmitted = true;
        const isMarried = this.decedentHiers?.value?.isMarried;
        const anyChildren = this.decedentHiers?.value?.anyChildren;
        const anyCustodian = this.decedentHiers?.value?.anyCustodian;
        const anyNonFamilyMember = this.decedentHiers?.value?.anyNonFamilyMember;

        // Validation: Prevent assigning the same child to multiple custodians
        if (anyCustodian) {
            const custodiansArray = this.decedentHiers.get('custodians') as FormArray;
            const selectedChildren: Record<string, number[]> = {};
            custodiansArray.controls.forEach((control, idx) => {
                const childName = control.get('childrenName')?.value;
                // Reset custom error state
                // control.get('childrenName')?.setErrors(null);
                const childNameControl = control.get('childrenName');
                if (childNameControl) {
                    const errors = childNameControl.errors;
                    if (errors) {
                        delete errors['duplicate'];
                        if (Object.keys(errors).length === 0) {
                            childNameControl.setErrors(null);
                        } else {
                            childNameControl.setErrors(errors);
                        }
                    }
                }
                if (childName) {
                    if (!selectedChildren[childName]) {
                        selectedChildren[childName] = [];
                    }
                    selectedChildren[childName].push(idx);
                }
            });
            const duplicateChild = Object.keys(selectedChildren).find(
                (child) => selectedChildren[child].length > 1
            );
            if (duplicateChild) {
                // Set error on all duplicate controls
                selectedChildren[duplicateChild].forEach(idx => {
                    custodiansArray.at(idx).get('childrenName')?.setErrors({ duplicate: true });
                });
                this.toastr.error(`The child "${duplicateChild}" is already under a custodian`, 'Error');
                return;
            }
        }

        if (!anyChildren) {
            const vehicalDetailsArray = this.decedentHiers.get('childrens') as FormArray;
            this.childernsDetailsForm.controls.forEach((control) => {
                control.get("spouseName")?.clearValidators;
                control.get("streetAddress1")?.clearValidators;
                control.get("country")?.clearValidators;
                control.get("city")?.clearValidators;
                control.get("state")?.clearValidators;
                control.get("zipCode")?.clearValidators;
                control.get("phoneNo")?.clearValidators;
                control.get("dateOfBirth")?.clearValidators;
                control.get("isDeceased")?.clearValidators;
                control.get("isChildOfSpouse")?.clearValidators;
                control.get("isMinor")?.clearValidators;
                // control.get("county")?.clearValidators;
            });

            const vehicalDetailsArray2 = this.decedentHiers.get('custodians') as FormArray;
            this.custodianDetailsForm.controls.forEach((control) => {
                control.get("spouseName")?.clearValidators;
                control.get("streetAddress1")?.clearValidators;
                control.get("country")?.clearValidators;
                control.get("city")?.clearValidators;
                control.get("state")?.clearValidators;
                control.get("zipCode")?.clearValidators;
                control.get("phoneNo")?.clearValidators;
                control.get("dateOfBirth")?.clearValidators;
                control.get("isDeceased")?.clearValidators;
                control.get("isChildOfSpouse")?.clearValidators;
                control.get("isMinor")?.clearValidators;
                // control.get("county")?.clearValidators;
            });

            while (vehicalDetailsArray.length > 0) {
                vehicalDetailsArray.removeAt(0);
            }
            while (vehicalDetailsArray2.length > 0) {
                vehicalDetailsArray2.removeAt(0);
            }
        }

        if (!isMarried) {
            const vehicalDetailsArray = this.decedentHiers.get('spouseDetails') as FormArray;
            this.spouseDetailsForm.controls.forEach((control) => {
                control.get("spouseName")?.clearValidators;
                control.get("streetAddress1")?.clearValidators;
                control.get("country")?.clearValidators;
                control.get("city")?.clearValidators;
                control.get("state")?.clearValidators;
                control.get("zipCode")?.clearValidators;
                control.get("phoneNo")?.clearValidators;
                control.get("dateOfBirth")?.clearValidators;
                control.get("isDeceased")?.clearValidators;
                control.get("isChildOfSpouse")?.clearValidators;
                control.get("isMinor")?.clearValidators;
                // control.get("county")?.clearValidators;
            });

            while (vehicalDetailsArray.length > 0) {
                vehicalDetailsArray.removeAt(0);
            }
            this.surveyModal.decedentAssets.vehicalDetails.forEach((x: any) => {
                x.isVehicleTransferredToSpouse = false;
            });

            this.settingValueInHeirForSurvivingSpouse('splice');
        }

        if (!anyCustodian) {
            const vehicalDetailsArray = this.decedentHiers.get('custodians') as FormArray;
            this.custodianDetailsForm.controls.forEach((control) => {
                control.get("spouseName")?.clearValidators;
                control.get("streetAddress1")?.clearValidators;
                control.get("country")?.clearValidators;
                control.get("city")?.clearValidators;
                control.get("state")?.clearValidators;
                control.get("zipCode")?.clearValidators;
                control.get("phoneNo")?.clearValidators;
                control.get("dateOfBirth")?.clearValidators;
                control.get("isDeceased")?.clearValidators;
                control.get("isChildOfSpouse")?.clearValidators;
                control.get("isMinor")?.clearValidators;
                // control.get("county")?.clearValidators;
            });
            while (vehicalDetailsArray.length > 0) {
                vehicalDetailsArray.removeAt(0);
            }
        }

        if (!anyNonFamilyMember) {
            const vehicalDetailsArray = this.decedentHiers.get('nonFamilyMembers') as FormArray;
            this.nonFamilyMembersDetails.controls.forEach((control) => {
                control.get("spouseName")?.clearValidators;
                control.get("streetAddress1")?.clearValidators;
                control.get("country")?.clearValidators;
                control.get("city")?.clearValidators;
                control.get("state")?.clearValidators;
                control.get("zipCode")?.clearValidators;
                control.get("phoneNo")?.clearValidators;
                control.get("dateOfBirth")?.clearValidators;
                control.get("isDeceased")?.clearValidators;
                control.get("isChildOfSpouse")?.clearValidators;
                control.get("isMinor")?.clearValidators;
                // control.get("county")?.clearValidators;
            });
            while (vehicalDetailsArray.length > 0) {
                vehicalDetailsArray.removeAt(0);
            }
        }

        this.decedentHiers.updateValueAndValidity();
        console.log(this.decedentHiers);
        if (this.decedentHiers.valid) {
            this.isSubmitted = false;

            /*this.SetQuestionResponses();*/
            this.checkForChildren();
            if (!this.isFormValid) {
                this.isFormValid = true;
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
                return;
            }


            // Merge nonFamilyMembers into childrens array
            const nonFamilyMembersData = this.decedentHiers.get('nonFamilyMembers')?.value || [];
            const childrensData = this.decedentHiers.get('childrens')?.value || [];

            // Set payload for nonFamilyMembers
            const updatedNonFamilyMembersData = nonFamilyMembersData.map((member: any) => {
                return {
                    ...member,
                    addressType: '',
                    isBeneficiary: null,
                    isChildOfSpouse: null,
                    isPrimary: null,
                    streetAddress2: ''
                };
            });

            this.settingValueInHeirForSurvivingSpouse('update');
            const mergedChildrensData = [...childrensData, ...updatedNonFamilyMembersData];

            const childrensFormArray = this.$fb.array(mergedChildrensData.map(child => this.createChildernsFormGroupNew(child)));

            // Update childrens array with merged data
            this.decedentHiers.setControl('childrens', childrensFormArray);
            delete this.decedentHiers.value.nonFamilyMembers;
            const spouseDetails = this.decedentHiers.get('spouseDetails')?.value;
            if (Array.isArray(spouseDetails)) {
                spouseDetails.forEach((spouse: any) => {
                    if (spouse.dateOfDeath) {
                        const formattedDate = this._dateUtils.formatDateForStorage(spouse.dateOfDeath);
                        spouse.dateOfDeath = formattedDate;
                    }
                });
            }

            // Format dateOfBirth for children and non-family members
            const childrensDetails = this.decedentHiers.get('childrens')?.value;
            if (Array.isArray(childrensDetails)) {
                childrensDetails.forEach((child: any) => {
                    if (child.dateOfBirth) {
                        const formattedDate = this._dateUtils.formatDateForStorage(child.dateOfBirth);
                        child.dateOfBirth = formattedDate;
                    }
                });
            }

            // Handle merged non-family members that are now in childrens array
            if (Array.isArray(mergedChildrensData)) {
                mergedChildrensData.forEach((child: any) => {
                    if (child.dateOfBirth) {
                        const formattedDate = this._dateUtils.formatDateForStorage(child.dateOfBirth);
                        child.dateOfBirth = formattedDate;
                    }
                });
            }
            this.surveyModal.decedentHeir = this.decedentHiers.value;


            this.surveyModal.openingClientDetails.waiverDetails = this._genericService.childrenAliveStringForWaiver(this.surveyModal.openingClientDetails.waiverDetails, this.surveyModal.decedentHeir.childrens);
            this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill = this._genericService.childrenAliveString(this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill, this.surveyModal.decedentHeir.childrens);
            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister = this._genericService.childrenAliveString(this.surveyModal.openingClientDetails.isPersonEntitledToAdminister, this.surveyModal.decedentHeir.childrens);

            this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing = this._genericService.childrenAliveString(this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing, this.surveyModal.decedentHeir.childrens);

            if (this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing != undefined) {
                this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing = this._genericService.childrenAliveString(this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing, this.surveyModal.decedentHeir.childrens);
                // Remove spouse from waiverPersonList if deceased
                if (Array.isArray(this.surveyModal.decedentHeir.spouseDetails)) {
                    this.surveyModal.decedentHeir.spouseDetails.forEach(spouse => {
                        if (spouse.isDeceased && Array.isArray(this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing)) {
                            const spouseName = spouse.spouseName ?? '';
                            if (spouseName) {
                                const idx = this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.indexOf(spouseName);
                                if (idx !== -1) {
                                    this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.splice(idx, 1);
                                }
                            }
                        }
                    });
                }
            }

            if (!this.decedentHiers?.value?.isMarried) {
                this.inventorySurveyModal.inventoryClientDetails.doesVehicleTransferedWithSpouse = false;
                this.inventorySurveyModal.inventoryClientDetails.isLowestValueVehicle = false;

                this.surveyModal.decedentAssets.vehicalDetails.forEach((x: any) => {
                    x.isVehicleTransferredToSpouse = false;
                });
            }

            if (this.decedentHiers?.value?.isMarried && this.decedentHiers.value.spouseDetails.length > 0 && this.decedentHiers.value.spouseDetails[0].isDeceased) {
                this.inventorySurveyModal.inventoryClientDetails.allowanceAmountForSurvivingManual = null;
                this.inventorySurveyModal.inventoryClientDetails.allowanceAmountForSurvivingAuto = null;
                this.inventorySurveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse = null;
            }
            if (!this.decedentHiers?.value?.isMarried) {
                this.inventorySurveyModal.inventoryClientDetails.allowanceAmountForSurvivingManual = null;
                this.inventorySurveyModal.inventoryClientDetails.allowanceAmountForSurvivingAuto = null;
                this.inventorySurveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse = null;
            }

            this.saveInventorySurveyByFetch();


            if (this.accoutningSurveyModal.userInterview.waiverPersonList != undefined) {
                this.accoutningSurveyModal.userInterview.waiverPersonList = this._genericService.childrenAliveString(this.accoutningSurveyModal.userInterview.waiverPersonList, this.surveyModal.decedentHeir.childrens);
                // Remove spouse from waiverPersonList if deceased
                if (Array.isArray(this.surveyModal.decedentHeir.spouseDetails)) {
                    this.surveyModal.decedentHeir.spouseDetails.forEach(spouse => {
                        if (spouse.isDeceased && Array.isArray(this.accoutningSurveyModal.userInterview.waiverPersonList)) {
                            const spouseName = spouse.spouseName ?? '';
                            if (spouseName) {
                                const idx = this.accoutningSurveyModal.userInterview.waiverPersonList.indexOf(spouseName);
                                if (idx !== -1) {
                                    this.accoutningSurveyModal.userInterview.waiverPersonList.splice(idx, 1);
                                }
                            }
                        }
                    });
                }
            }
            if (this.accoutningSurveyModal.userInterview.legateesDeviseesHeirs != undefined) {
                this.accoutningSurveyModal.userInterview.legateesDeviseesHeirs = this._genericService.childrenAliveString(this.accoutningSurveyModal.userInterview.legateesDeviseesHeirs, this.surveyModal.decedentHeir.childrens);
                if (Array.isArray(this.surveyModal.decedentHeir.spouseDetails)) {
                    this.surveyModal.decedentHeir.spouseDetails.forEach(spouse => {
                        if (spouse.isDeceased && Array.isArray(this.accoutningSurveyModal.userInterview.legateesDeviseesHeirs)) {
                            const spouseName = spouse.spouseName ?? '';
                            if (spouseName) {
                                const idx = this.accoutningSurveyModal.userInterview.legateesDeviseesHeirs.indexOf(spouseName);
                                if (idx !== -1) {
                                    this.accoutningSurveyModal.userInterview.legateesDeviseesHeirs.splice(idx, 1);
                                }
                            }
                        }
                    });
                }
            }
            if (this.accoutningSurveyModal.userInterview.beneficiaryListOfSpecificBequestPerson != undefined) {
                this.accoutningSurveyModal.userInterview.beneficiaryListOfSpecificBequestPerson = this._genericService.childrenAliveString(this.accoutningSurveyModal.userInterview.beneficiaryListOfSpecificBequestPerson, this.surveyModal.decedentHeir.childrens);
                if (Array.isArray(this.surveyModal.decedentHeir.spouseDetails)) {
                    this.surveyModal.decedentHeir.spouseDetails.forEach(spouse => {
                        if (spouse.isDeceased && Array.isArray(this.accoutningSurveyModal.userInterview.beneficiaryListOfSpecificBequestPerson)) {
                            const spouseName = spouse.spouseName ?? '';
                            if (spouseName) {
                                const idx = this.accoutningSurveyModal.userInterview.beneficiaryListOfSpecificBequestPerson.indexOf(spouseName);
                                if (idx !== -1) {
                                    this.accoutningSurveyModal.userInterview.beneficiaryListOfSpecificBequestPerson.splice(idx, 1);
                                }
                            }
                        }
                    });
                }
            }
            if (this.accoutningSurveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList != undefined) {
                this.accoutningSurveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList = this._genericService.childrenAliveString(this.accoutningSurveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList, this.surveyModal.decedentHeir.childrens);
                if (Array.isArray(this.surveyModal.decedentHeir.spouseDetails)) {
                    this.surveyModal.decedentHeir.spouseDetails.forEach(spouse => {
                        if (spouse.isDeceased && Array.isArray(this.accoutningSurveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList)) {
                            const spouseName = spouse.spouseName ?? '';
                            if (spouseName) {
                                const idx = this.accoutningSurveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList.indexOf(spouseName);
                                if (idx !== -1) {
                                    this.accoutningSurveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList.splice(idx, 1);
                                }
                            }
                        }
                    });
                }
            }

            if (Array.isArray(this.accoutningSurveyModal.userInterview.beneficiaryShareDetailList)) {
                // Collect names of all deceased beneficiaries (spouses and children)
                const deceasedBeneficiaries: string[] = [];

                // Add deceased spouses to the array
                if (Array.isArray(this.surveyModal.decedentHeir.spouseDetails)) {
                    this.surveyModal.decedentHeir.spouseDetails.forEach(spouse => {
                        if (spouse.isDeceased === true && spouse.spouseName) {
                            deceasedBeneficiaries.push(spouse.spouseName);
                        }
                    });
                }

                // Add deceased children to the array
                if (Array.isArray(this.surveyModal.decedentHeir.childrens)) {
                    this.surveyModal.decedentHeir.childrens.forEach(child => {
                        if (child.isDeceased === true && child.childrenName) {
                            deceasedBeneficiaries.push(child.childrenName);
                        }
                    });
                }

                // Reset sharePercentage for deceased beneficiaries in beneficiaryShareDetailList
                this.accoutningSurveyModal.userInterview.beneficiaryShareDetailList.forEach(beneficiary => {
                    if (deceasedBeneficiaries.includes(beneficiary.beneficiaryName)) {
                        beneficiary.sharePercentage = null;
                    }
                });
            }

            this.saveAccountingSurveyByFetch();

            const model = this.surveyModal;
            if (!this.decedentHiers?.value?.isMarried) {
                model.decedentHeir.childrens.forEach(x => x.isChildOfSpouse = false);
            }


            // Set isBenefiaciary to false if isDeceased is true
            model.decedentHeir.childrens.forEach(x => {
                x.streetAddress1 = x.streetAddress1?.trim();
                x.city = x.city?.trim();
                x.childrenName = x.childrenName?.trim();
                if (x.isDeceased === true) {
                    x.isBenefiaciary = false;
                }
                // Format dateOfBirth for storage, or set to null if empty
                if (x.dateOfBirth && x.dateOfBirth !== "") {
                    x.dateOfBirth = this._dateUtils.formatDateForStorage(x.dateOfBirth);
                } else {
                    x.dateOfBirth = null;
                }
            });


            model.decedentHeir.spouseDetails.forEach(x => {
                x.streetAddress1 = x.streetAddress1?.trim();
                x.city = x.city?.trim();
                x.spouseName = x.spouseName?.trim();
            });

            this.childrensDuplicate = model.decedentHeir.childrens;
            if (this.nonFamilyMemebers.length > 0)
                this.childrensDuplicate.push(...this.nonFamilyMemebers);

            if ((this.decedentHiers?.value?.isMarried && this.surveyModal.decedentHeir.spouseDetails.length > 0) || !this.decedentHiers?.value?.isMarried) {
                if (!this.decedentHiers?.value?.isMarried || this.surveyModal.decedentHeir.spouseDetails[0].isDeceased) {
                    let isSurvivingSpousePresent = this.childrensDuplicate.filter((x: any) => x.relationship == "Surviving Spouse");
                    if (isSurvivingSpousePresent.length > 0) {
                        isSurvivingSpousePresent.forEach((x: any) => {
                            const index = this.childrensDuplicate.findIndex(x);
                            this.childrensDuplicate.splice(index, 1);
                        })
                    }

                    isSurvivingSpousePresent = this.fatherMotherListInChildrenList.filter((x: any) => x.relationship == "Surviving Spouse");
                    if (isSurvivingSpousePresent.length > 0) {
                        isSurvivingSpousePresent.forEach((x: any) => {
                            this.splicingValueOfNonFamilyMember(x);
                        })
                    }
                }
            }

            const isMatterUnMarriedOrSpouseDeceased = this.isMatterUnMarriedOrSpouseDeceased();

            if (!isMatterUnMarriedOrSpouseDeceased) {
                this.settingValueInHeirForSurvivingSpouse('update');
                this.changesInSpouseNameForOpeningSurveyUserInterview('update');
                this.changesInSpouseNameForInventorySurveyUserInterview('update');
            }
            else {
                this.settingValueInHeirForSurvivingSpouse('splice');
                this.changesInSpouseNameForOpeningSurveyUserInterview('splice');
                this.changesInSpouseNameForInventorySurveyUserInterview('splice');
            }


            if (this.fatherMotherListInChildrenList.length > 0) {

                const values = this.childrensDuplicate.filter(x => x.relationship == "Surviving Spouse" || x.isCharitableTrust || x.relationship == "Other Family Member");
                if (values.length == 0) {
                    this.childrensDuplicate.push(...this.fatherMotherListInChildrenList);
                }
                else {
                    this.gettingValueForFatherMother();
                }
            }




            this.makingSurvivingSpouseAtTopOfList(this.childrensDuplicate);

            this.surveyModal.decedentHeir.childrens = this.childrensDuplicate;
            this.surveyModal.decedentHeir.childrens.forEach(child => {
                if (child.isFamilyMember === null) {
                    child.isFamilyMember = true;
                }
                // Format dateOfBirth for storage before API call
                if (child.dateOfBirth && child.dateOfBirth !== "") {
                    child.dateOfBirth = this._dateUtils.formatDateForStorage(child.dateOfBirth);
                }
            });

            this.makingOpeningSurveyWaiverDataNull();
            this.loader.setLoading(true);
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this.tenantId
                },
                body: JSON.stringify({
                    query: SAVE_OPENING_SURVERY,
                    variables: {
                        parameter: model,
                    },
                })

            })
            const rsponseBody = await response.json();

            this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
            if (this.isDataSaved) {
                this.surveyEventService.next({
                    spouseExistAndAlive: this.decedentHiers?.value?.isMarried && !this.decedentHiers.value.spouseDetails[0]?.isDeceased
                });
                const customEvent = new CustomEvent('surveyUpdated', {
                    detail: {
                        selectedRoute: 'opening-heirs',
                        isNavigateToNext: true
                    }
                });
                window.dispatchEvent(customEvent);
                this.navigateToNext.emit('opening-documents')
                if (await this.isFullyAttempted()) {
                    localStorage.setItem("isStepCompleted", "2");
                    this.emitStepComplete.emit(4);
                }
                else {
                    localStorage.setItem("isStepCompleted", "0");
                    this.emitStepComplete.emit(4);
                }
                this.toast = {
                    message: 'Survey Updated Successfully!',
                    title: 'Success',
                    type: "s",
                    ic: {
                        timeOut: 2500,
                        closeButton: true,
                    } as IndividualConfig,
                };
                this.toastr.success(
                    this.toast.message,
                    this.toast.title,
                    this.toast.ic,
                );
                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
                this.emitStepChange.emit(this.activeStep + 1);
            }

        }

        else {
            this.decedentHiers.updateValueAndValidity();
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

    async checkForChildren() {
        this.dateOfBirthError = [];
        this.dateOfBirthErrorNonFamily = [];
        this.phoneNumberError = [];
        this.phoneNumberErrorNonFamily = [];
        const selectedRelationship = this.childernsDetailsForm.controls;
        const selectedNonFamilyMember = this.nonFamilyMembersDetails.controls;
        selectedRelationship.forEach((x: any, i: number) => {

            if ((x.value.dateOfBirth == null || x.value.dateOfBirth == '' || x.value.parent == undefined) && (x.value.relationship != 'Son' && x.value.relationship != 'Daughter' && x.value.isMinor)) {
                this.isFormValid = false;
            }
            if (x.value.isMinor && (x.value.dateOfBirth == null || x.value.dateOfBirth == '')) {
                this.isFormValid = false;
                this.dateOfBirthError[i] = true;
            }
            else {
                this.dateOfBirthError[i] = false;
            }
            if (x.value.parent == undefined && (x.value.relationship != 'Son' && x.value.relationship != 'Daughter')) {
                this.isFormValid = false;
            }

        });
        selectedNonFamilyMember.forEach((x: any, i: number) => {

            if ((x.value.dateOfBirth == null || x.value.dateOfBirth == '') && (x.value.relationship != 'Son' && x.value.relationship != 'Daughter' && x.value.isMinor)) {
                this.isFormValid = false;
            }
            if (x.value.isMinor && (x.value.dateOfBirth == null || x.value.dateOfBirth == '')) {
                this.isFormValid = false;
                this.dateOfBirthErrorNonFamily[i] = true;
            }
            else {
                this.dateOfBirthErrorNonFamily[i] = false;
            }

        });
    }
    async SetQuestionResponses() {
        let responses = 0;
        if (!this.surveyModal.decedentAssets.anyExpectedMoney) {
            responses += 1;
            this.surveyModal.decedentAssets.expectedMoneyDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.expectedMoneyDetails.length == 0) {
                responses += 1;
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyInvestments) {
            responses += 1;
            this.surveyModal.decedentAssets.investmentDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.investmentDetails.length == 0) {
                responses += 1;
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyJointBankAccount) {
            responses += 1;
            this.surveyModal.decedentAssets.bankDetails = [];
        }
        else {
            responses += 1;
            if (this.surveyModal.decedentAssets.bankDetails.length == 0) {

                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyLifeInsurancePolicies) {
            responses += 1;
            this.surveyModal.decedentAssets.lifeInsurancePolicies = [];
        }

        else {
            responses += 1;
            if (this.surveyModal.decedentAssets.lifeInsurancePolicies.length == 0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyOwnBusiness) {
            responses += 1;
            this.surveyModal.decedentAssets.ownBusinessDetails = [];
        }
        else {
            responses += 1;
            if (this.surveyModal.decedentAssets.ownBusinessDetails.length == 0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyPaidVehical) {
            responses += 1;
            this.surveyModal.decedentAssets.vehicalDetails = [];
        }
        else {
            responses += 1;
            if (this.surveyModal.decedentAssets.vehicalDetails.length == 0) {
                this.isFormValid = false;
            }
        }


        if (!this.surveyModal.decedentAssets.anyRealEstate) {
            responses += 1;
            this.surveyModal.decedentAssets.realEstates = [];
        }

        else {
            responses += 1;
            if (this.surveyModal.decedentAssets.realEstates.length == 0) {
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyUncashedChecks) {
            responses += 1;
            this.surveyModal.decedentAssets.uncashedCheckDetails = [];
        }
        else {
            if (this.surveyModal.decedentAssets.uncashedCheckDetails.length == 0) {
                responses += 1;
                this.isFormValid = false;
            }
        }

        if (!this.surveyModal.decedentAssets.anyValuableProperty) {
            responses += 1;
            this.surveyModal.decedentAssets.valuablePersonalProperties = [];
        }
        else {
            responses += 1;
            if (this.surveyModal.decedentAssets.valuablePersonalProperties.length == 0) {
                this.isFormValid = false;
            }
        }
        ////this.surveyService.MatterModel.descentHeirQuestionAttempted = responses;
    }



    remove(formDetails: any, key: any) {
        if (formDetails == 'childrens') {
            this.isQuestionTwoAttempted = false;
            this.surveyModal.decedentHeir.custodians = [];
            this.decedentHiers.controls['anyCustodian'].setValue(false);
            const vehicalDetailsArray2 = this.decedentHiers.get(`custodians`) as FormArray;
            while (vehicalDetailsArray2.length > 0) {
                vehicalDetailsArray2.removeAt(0);
                this.addCustomerChildName();
            }
            if (this.fatherMotherListInChildrenList.length > 0) {
                const values = this.childrensDuplicate.filter(x => x.relationship == "Father" || x.relationship == "Mother" || x.relationship == 'Surviving Spouse' || x.relationship == 'Other Family Member' || x.isCharitableTrust);
                if (values.length == 0) {
                    this.childrensDuplicate.push(...this.fatherMotherListInChildrenList);
                }
                else {
                    this.gettingValueForFatherMother();
                }
            }
            const customEvent = new CustomEvent('changeCount', {
                detail: {
                    selectedRoute: 'opening-heirs',
                    count: 3
                }
            });
            window.dispatchEvent(customEvent);
        }
        this.decedentHiers.get(`${key}`)?.valueChanges.subscribe((value) => {
            const vehicalDetailsArray = this.decedentHiers.get(`${formDetails}`) as FormArray;
            if (!value) {

                this.spouseDetailsForm.controls.forEach((control) => {
                    control.get("spouseName")?.clearValidators;
                    control.get("streetAddress1")?.clearValidators;
                    control.get("country")?.clearValidators;
                    control.get("city")?.clearValidators;
                    control.get("state")?.clearValidators;
                    control.get("zipCode")?.clearValidators;
                    control.get("phoneNo")?.clearValidators;
                    control.get("dateOfBirth")?.clearValidators;
                    control.get("isDeceased")?.clearValidators;
                    control.get("isChildOfSpouse")?.clearValidators;
                    control.get("isMinor")?.clearValidators;
                    control.get("dateOfDeath")?.clearValidators;
                });

                // If 'No' is selected, clear the vehicalDetails FormArray
                while (vehicalDetailsArray.length > 0) {
                    vehicalDetailsArray.removeAt(0);
                    this.addCustomerChildName();
                }
            }
        });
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

    validateString(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return true
        }
        return false
    }


    relationShipDropDown(index: number) {
        const selectedRelationship = this.childernsDetailsForm.controls[index]?.get('relationship')?.value;
        if (selectedRelationship === 'Son' || selectedRelationship === 'Daughter') {
            return true;
        }
        else {
            return false;
        }
    }


    onIsMinorLoad(index: number) {
        const selectedRelationship = this.childernsDetailsForm.controls;
        const selectedRelationshipNonFamily = this.nonFamilyMembersDetails.controls;

        selectedRelationship.forEach((x: any, i: number) => {
            if (index != i) {
                return;
            }
            const d = new Date(x.value.dateOfBirth)

            if (x.value.dateOfBirth == null || x.value.dateOfBirth == '') {
                return;
            }
            const timeDiff = Math.abs(Date.now() - d.getTime());
            const age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);

            if (isNaN(age)) {
                this.childernsDetailsForm.controls[index]?.get('isMinor')?.setValue(false);
            }
            if (age > 18) {
                this.childernsDetailsForm.controls[index]?.get('isMinor')?.setValue(false);
            }
            else {
                this.childernsDetailsForm.controls[index]?.get('isMinor')?.setValue(true);
            }

            if (x.value.dateOfBirth == "") {
                this.nonFamilyMembersDetails.controls[index]?.get('isMinor')?.setValue(false);
            }
        });

        selectedRelationshipNonFamily.forEach((x: any, i: number) => {
            if (index != i) {
                return;
            }

            if (x.value.dateOfBirth == null || x.value.dateOfBirth == '') {
                return;
            }

            const d = new Date(x.value.dateOfBirth)
            const timeDiff = Math.abs(Date.now() - d.getTime());
            const age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);

            if (isNaN(age)) {
                this.nonFamilyMembersDetails.controls[index]?.get('isMinor')?.setValue(false);
            }
            if (age > 18) {
                this.nonFamilyMembersDetails.controls[index]?.get('isMinor')?.setValue(false);
            }
            else {
                this.nonFamilyMembersDetails.controls[index]?.get('isMinor')?.setValue(true);
            }
            if (x.value.dateOfBirth == "") {
                this.nonFamilyMembersDetails.controls[index]?.get('isMinor')?.setValue(false);
            }
        });
    }

    onRelationshipChangeLoad(index: number) {
        const selectedRelationship = this.childernsDetailsForm.controls[index]?.get('relationship')?.value;

        // Check if selectedRelationship is not null or undefined before proceeding
        if (selectedRelationship !== null && selectedRelationship !== undefined) {
            // Set visibility based on selected relationship
            this.showDeceasedCheckbox = true; // Always show the "Deceased" checkbox
            this.showChildOfSpouseCheckbox = selectedRelationship === 'Son' || selectedRelationship === 'Daughter';
            if (selectedRelationship === 'Son' || selectedRelationship === 'Daughter') {
                const index2 = this.parentList.findIndex(x => x.value === this.matterName);
                if (index2 == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = this.matterName;
                    dropDown.index = 0;
                    dropDown.optionName = this.matterName;
                    dropDown.relationship = "Surviving Spouse"
                    this.parentList.push(dropDown);
                }
                this.childernsDetailsForm.controls[index]?.get('parent')?.enable();
                const matterName = localStorage.getItem('matterName2');
                this.childernsDetailsForm.controls[index]?.get('parent')?.setValue(matterName);
                this.childernsDetailsForm.controls[index]?.get('parent')?.disable();
            }
            else {
                this.childernsDetailsForm.controls[index]?.get('parent')?.enable();
                const abc = this.childernsDetailsForm.controls[index]?.get('parent')?.value;
            }
        } else {
            // Handle the case where the selected relationship is null or undefined
            // You may want to provide a default behavior or log an error message
            console.error('Selected relationship is null or undefined.');
        }
    }

    onRelationshipChange(index: number) {
        const selectedRelationship = this.childernsDetailsForm.controls[index]?.get('relationship')?.value;
        // Check if selectedRelationship is not null or undefined before proceeding
        if (selectedRelationship !== null && selectedRelationship !== undefined) {
            // Set visibility based on selected relationship
            this.showDeceasedCheckbox = true; // Always show the "Deceased" checkbox
            this.showChildOfSpouseCheckbox = selectedRelationship === 'Son' || selectedRelationship === 'Daughter';
            if (selectedRelationship === 'Son' || selectedRelationship === 'Daughter') {
                const index2 = this.parentList.findIndex(x => x.value === this.matterName);
                if (index2 == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = this.matterName;
                    dropDown.index = index;
                    dropDown.optionName = this.matterName;
                    dropDown.relationship = "Surviving Spouse"
                    this.parentList.push(dropDown);
                }
                this.childernsDetailsForm.controls[index]?.get('parent')?.enable();
                const matterName = localStorage.getItem('matterName2');
                this.childernsDetailsForm.controls[index]?.get('parent')?.setValue(matterName);
                this.childernsDetailsForm.controls[index]?.get('parent')?.disable();
            }
            else {
                this.childernsDetailsForm.controls[index]?.get('parent')?.enable();
                this.childernsDetailsForm.controls[index]?.get('parent')?.setValue("");
            }

        } else {
            // Handle the case where the selected relationship is null or undefined
            // You may want to provide a default behavior or log an error message
            console.error('Selected relationship is null or undefined.');
        }
    }



    onRelationshipChangeEdited(index: number) {
        const selectedRelationship = this.childernsDetailsForm.controls[index]?.get('relationship')?.value;
        // Check if selectedRelationship is not null or undefined before proceeding
        if (selectedRelationship !== null && selectedRelationship !== undefined) {
            // Set visibility based on selected relationship
            this.showDeceasedCheckbox = true; // Always show the "Deceased" checkbox
            this.showChildOfSpouseCheckbox = selectedRelationship === 'Son' || selectedRelationship === 'Daughter';
            if (selectedRelationship === 'Son' || selectedRelationship === 'Daughter') {
                const index2 = this.parentList.findIndex(x => x.value === this.matterName);
                if (index2 == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = this.matterName;
                    dropDown.index = index;
                    dropDown.optionName = this.matterName;
                    dropDown.relationship = "Surviving Spouse"
                    this.parentList.push(dropDown);
                }
                this.childernsDetailsForm.controls[index]?.get('parent')?.enable();
                const matterName = localStorage.getItem('matterName2');
                this.childernsDetailsForm.controls[index]?.get('parent')?.setValue(matterName);
                this.childernsDetailsForm.controls[index]?.get('parent')?.disable();
            }
            else {
                this.childernsDetailsForm.controls[index]?.get('parent')?.enable();
            }

        }
    }

    addingDataInChildren() {
        const controls = this.childernsDetailsForm.controls;
        controls.forEach((x: any, i: number) => {

            if (x.value.dateOfBirth == null || x.value.dateOfBirth == '') {
                const index = this.parentList.findIndex(x => x.value === this.matterName);
                if (index == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = this.matterName;
                    dropDown.index = -1;
                    dropDown.optionName = this.matterName;
                    dropDown.relationship = "Surviving Spouse";
                    this.parentList.push(dropDown);
                    this.onRelationshipChange(i);
                }
                const index2 = this.childrenList.findIndex(y => y.index === x.index);
                if (index2 == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = x.value.childrenName;
                    dropDown.index = i;
                    dropDown.optionName = x.value.childrenName;
                    dropDown.relationship = x.value.relationship;
                    //this.childrenList.push(dropDown);
                    this.onRelationshipChange(i);
                }
                else {
                    this.childrenList[index2].value = x.value.childrenName;
                    this.childrenList[index2].index = i;
                    this.childrenList[index2].optionName = x.value.childrenName;
                    this.childrenList[index2].relationship = x.value.relationship;
                    this.onRelationshipChange(i);
                }
            }
            else {
                const index = this.parentList.findIndex(x => x.value === this.matterName);
                if (index == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = this.matterName;
                    dropDown.index = -1;
                    dropDown.optionName = this.matterName;
                    dropDown.relationship = "Surviving Spouse";
                    this.parentList.push(dropDown);
                    this.onRelationshipChange(i);
                }
                const index2 = this.parentList.findIndex(y => y.value === x.value.childrenName);
                if (index2 == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = x.value.childrenName;
                    dropDown.index = i;
                    dropDown.optionName = x.value.childrenName;
                    dropDown.relationship = x.value.relationShip;
                    this.parentList.push(dropDown);
                    this.onRelationshipChange(i);
                }
            }

        })
    }


    addingDataInParentsWithIdChecked(id: number, event: any) {
        if (event.checked) {
            const controls = this.childernsDetailsForm.controls;
            controls.forEach((x: any, i: number) => {
                if (id != i) {
                    return;
                }

                if (x.value.dateOfBirth == null || x.value.dateOfBirth == "") {
                    return;
                }
                const d = new Date(x.value.dateOfBirth)
                const timeDiff = Math.abs(Date.now() - d.getTime());
                const age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);

                if (isNaN(age)) {
                    return;
                }

                if (age > 18) {
                    const minorValue = this.childernsDetailsForm.controls[id]?.get('isMinor')?.value;
                    if (minorValue) {
                        this.childernsDetailsForm.controls[id]?.get('dateOfBirth')?.setValue(null);
                        this.toast = {
                            message: x.value.childrenName + ' is a Minor.!',
                            title: 'Update',
                            type: "s",
                            ic: {
                                timeOut: 2500,
                                closeButton: true,
                            } as IndividualConfig,
                        };

                        this.toastr.success
                            (
                                this.toast.message,
                                this.toast.title,
                                this.toast.ic,
                            );
                    }
                }
                else {
                    const dropDown = new DropDownClass();
                    dropDown.value = x.value.childrenName;
                    dropDown.index = i;
                    dropDown.optionName = x.value.childrenName;
                    this.childrenList.push(dropDown);
                    this.childernsDetailsForm.controls[id]?.get('isMinor')?.setValue(true);

                }
            });
        }
        else {

            const controls = this.childernsDetailsForm.controls;
            this.childrenList = [];
            controls.forEach((x: any, i: number) => {
                if (id != i) {
                    return;
                }
                if (x.value.dateOfBirth == null || x.value.dateOfBirth == "") {
                    return;
                }
                const d = new Date(x.value.dateOfBirth)
                const timeDiff = Math.abs(Date.now() - d.getTime());
                const age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);

                if (isNaN(age)) {
                    return;
                }
                if (age > 18) {
                    this.childernsDetailsForm.controls[id]?.get('isMinor')?.setValue(false);
                    this.toast = {
                        message: x.value.childrenName + ' is not a Minor.!',
                        title: 'Update',
                        type: "s",
                        ic: {
                            timeOut: 2500,
                            closeButton: true,
                        } as IndividualConfig,
                    };

                    this.toastr.success
                        (
                            this.toast.message,
                            this.toast.title,
                            this.toast.ic,
                        );
                }
                else {

                    const dropDown = new DropDownClass();
                    dropDown.value = x.value.childrenName;
                    dropDown.index = i;
                    dropDown.optionName = x.value.childrenName;
                    this.childrenList.push(dropDown);

                    this.childernsDetailsForm.controls[id]?.get('isMinor')?.setValue(false);
                    this.childernsDetailsForm.controls[id]?.get('dateOfBirth')?.setValue(null);
                    this.bindingDataInParentList();
                    this.checkingForCustodianData();
                }
            });
        }
    }

    bindingDataInParentList() {
        const controls = this.childernsDetailsForm.controls;

        this.parentList = [];
        this.childrenList = [];

        if (this.matterName) {
            const dropDown = new DropDownClass();
            dropDown.value = this.matterName;
            dropDown.index = 0;
            dropDown.optionName = this.matterName;
            dropDown.relationship = "Surviving Spouse"; // or set as needed
            this.parentList.push(dropDown);
        }

        controls.forEach((control: any, i: number) => {
            const childName = control.get('childrenName')?.value;
            const relationship = control.get('relationship')?.value;
            const dateOfBirth = control.get('dateOfBirth')?.value;
            const parent = control.get('parent')?.value;
            control.get('parent')?.setValue(parent);
            const dob = new Date(dateOfBirth);
            const age = Math.floor((Date.now() - dob.getTime()) / (1000 * 3600 * 24 * 365.25));
            let isMinor = control.get('isMinor')?.value;
            isMinor = (isMinor === true || dateOfBirth != null) || isMinor === 'true' ? true : false;
            if (childName && ((!isNaN(age) && age > 18) || !isMinor)) {
                const dropDown = new DropDownClass();
                dropDown.value = childName;
                dropDown.index = i + 1;
                dropDown.optionName = childName;
                dropDown.relationship = relationship;
                this.parentList.push(dropDown);
            }
            else {
                const dropDown = new DropDownClass();
                dropDown.value = childName;
                dropDown.index = i;
                dropDown.optionName = childName;
                dropDown.relationship = relationship;
                this.childrenList.push(dropDown);
            }

        });

        this.childrenDataDuplicate = this.childernsDetailsForm.getRawValue();
        this.updateChildernDetailsAfterUpdate();
    }

    onMinorChange(index: number, event: any) {
        const isMinor = event.target.checked;
        const controls = this.childernsDetailsForm.controls;
        
        // Update the isMinor property for the specific child
        if (controls[index]) {
            controls[index].get('isMinor')?.setValue(isMinor);
            
            const childName = controls[index].get('childrenName')?.value;
            const relationship = controls[index].get('relationship')?.value;
            
            if (childName) {
                if (isMinor) {
                    // Child is becoming a minor
                    // Remove from parentList
                    this.parentList = this.parentList.filter(parent => parent.value !== childName);
                    
                    // If this child is selected as parent for any other child, clear those selections
                    controls.forEach((control: any) => {
                        const parent = control.get('parent')?.value;
                        if (parent === childName) {
                            control.get('parent')?.setValue('');
                        }
                    });
                    
                    // If this child is selected in custodian childrenName, clear it
                    if (this.custodianDetailsForm.length > 0) {
                        this.custodianDetailsForm.controls.forEach((control: any) => {
                            const custodianChildName = control.get('childrenName')?.value;
                            if (custodianChildName === childName) {
                                control.get('childrenName')?.setValue('');
                            }
                        });
                    }
                    
                    // Add to childrenList if not already there
                    const existsInChildrenList = this.childrenList.some(child => child.value === childName);
                    if (!existsInChildrenList) {
                        const dropDown = new DropDownClass();
                        dropDown.value = childName;
                        dropDown.index = index;
                        dropDown.optionName = childName;
                        dropDown.relationship = relationship;
                        this.childrenList.push(dropDown);
                    }
                } else {
                    // Child is becoming an adult
                    // Remove from childrenList
                    this.childrenList = this.childrenList.filter(child => child.value !== childName);
                    
                    if (this.custodianDetailsForm.length > 0) {
                        this.custodianDetailsForm.controls.forEach((control: any) => {
                            debugger
                            const custodianChildName = control.get('childrenName')?.value;
                            if (custodianChildName === childName) {
                                control.get('childrenName')?.setValue('');
                            }
                        });
                    }

                    // Add to parentList if not already there
                    const existsInParentList = this.parentList.some(parent => parent.value === childName);
                    if (!existsInParentList) {
                        const dropDown = new DropDownClass();
                        dropDown.value = childName;
                        dropDown.index = index + 1;
                        dropDown.optionName = childName;
                        dropDown.relationship = relationship;
                        this.parentList.push(dropDown);
                    }
                }
                
            }
        }
    }

    addingDataInParentsWithId(id: number, event: any, isNonFamilyMember?: boolean) {
        if (event.code == "Enter" || event.ctrlKey) {
            return;
        }
        if (!isNonFamilyMember) {
            // Clear lists before rebuilding




            const controls = this.childernsDetailsForm.controls;


            this.parentList = [];
            this.childrenList = [];

            if (this.matterName) {
                const dropDown = new DropDownClass();
                dropDown.value = this.matterName;
                dropDown.index = 0;
                dropDown.optionName = this.matterName;
                dropDown.relationship = "Surviving Spouse"; // or set as needed
                this.parentList.push(dropDown);
            }

            controls.forEach((control: any, i: number) => {
                const childName = control.get('childrenName')?.value;
                const relationship = control.get('relationship')?.value;
                const dateOfBirth = control.get('dateOfBirth')?.value;
                const parent = control.get('parent')?.value;
                control.get('parent')?.setValue(parent);
                const dob = new Date(dateOfBirth);
                const age = Math.floor((Date.now() - dob.getTime()) / (1000 * 3600 * 24 * 365.25));
                let isMinor = control.get('isMinor')?.value;
                if (childName && ((!isNaN(age) && age > 18) || !isMinor)) {
                    const dropDown = new DropDownClass();
                    dropDown.value = childName;
                    dropDown.index = i + 1;
                    dropDown.optionName = childName;
                    dropDown.relationship = relationship;
                    this.parentList.push(dropDown);
                }
                else {
                    const dropDown = new DropDownClass();
                    dropDown.value = childName;
                    dropDown.index = i;
                    dropDown.optionName = childName;
                    dropDown.relationship = relationship;
                    this.childrenList.push(dropDown);
                }

            });

            const isFromTime = (event.target != undefined && event.target.dateChange != undefined) ? true : false;
            if (!isFromTime) {
                if (this.childrenDataDuplicate.length > 0 && this.childrenDataDuplicate[id] != undefined) {
                    const childrenData = this.childrenDataDuplicate[id];
                    const oldParentName = childrenData.childrenName;
                    this.childernsDetailsForm.controls.forEach((control: any, i: number) => {
                        const currentParentName = control.get('parent')?.value;
                        if (currentParentName === oldParentName) {
                            console.log('value found')
                        }
                        else {
                            const parentName = control.get('parent')?.value;
                            control.get('parent')?.setValue(parentName);
                        }
                    });
                }

                if (this.custodianDetailsForm.length > 0 && this.childrenDataDuplicate[id] != undefined) {
                    const childrenData = this.childrenDataDuplicate[id];
                    const oldParentName = childrenData.childrenName;
                    this.custodianDetailsForm.controls.forEach((control: any, i: number) => {
                        const currentParentName = control.get('childrenName')?.value;
                        if (childrenData.childrenName !== currentParentName) {
                            console.log("data found")
                        }
                        else {
                            control.get('childrenName')?.setValue("");
                        }
                    });
                }
            }

            // Restore previous parent selections
            const selectedParents = controls.map(control => control.get('parent')?.value);
            controls.forEach((control: any, i: number) => {
                const prevParent = selectedParents[i];
                if (prevParent && this.parentList.some(p => p.value === prevParent)) {
                    control.get('parent')?.setValue(prevParent);
                } else {
                    control.get('parent')?.setValue("");
                }
            });


            this.childrenDataDuplicate = this.childernsDetailsForm.getRawValue();
            this.updateChildernDetailsAfterUpdate();
            this.custodianDataDuplicate = this.custodianDetailsForm.getRawValue();
            this.updateCustodianDetailsEdit();
        }
    }

    changeInChildrenCount() {
        const childrens = this.childernsDetailsForm.controls;
    }

    addingDataInParents() {

        const controls = this.childernsDetailsForm.controls;
        controls.forEach((x: any, i: number) => {

            this.onRelationshipChange(i);

            if (x.value.dateOfBirth != null && x.value.dateOfBirth != '') {

                const d = new Date(x.value.dateOfBirth)
                const timeDiff = Math.abs(Date.now() - d.getTime());
                const age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);

                if (isNaN(age)) {
                    return;
                }
                if (age > 18) {
                    this.childernsDetailsForm.controls[i]?.get('isMinor')?.setValue(false);
                    const index = this.parentList.findIndex(x => x.value === this.matterName);
                    if (index == -1) {
                        const dropDown = new DropDownClass();
                        dropDown.value = this.matterName;
                        dropDown.index = -1;
                        dropDown.optionName = this.matterName;
                        dropDown.relationship = "Surviving Spouse"
                        this.parentList.push(dropDown);
                        this.onRelationshipChange(i);
                    }
                    const dropDown = new DropDownClass();
                    dropDown.value = x.value.childrenName;
                    dropDown.index = i;
                    dropDown.optionName = x.value.childrenName;
                    dropDown.relationship = x.value.relationship;
                    this.parentList.push(dropDown);
                    this.onRelationshipChange(i);
                }
                else {
                    this.childernsDetailsForm.controls[i]?.get('isMinor')?.setValue(true);
                    const index2 = this.parentList.findIndex(y => y.index === x.index);
                    if (index2 == -1) {
                        const dropDown = new DropDownClass();
                        dropDown.value = x.value.childrenName;
                        dropDown.index = i;
                        dropDown.optionName = x.value.childrenName;
                        dropDown.relationship = x.value.relationship;

                        this.onRelationshipChange(i);
                    }
                }
            }
            else {
                const index = this.parentList.findIndex(x => x.value === this.matterName);
                if (index == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = this.matterName;
                    dropDown.index = -1;
                    dropDown.optionName = this.matterName;
                    dropDown.relationship = "Surviving Spouse"
                    this.parentList.push(dropDown);
                    this.onRelationshipChange(i);
                }

                let index2 = this.childrenList.findIndex(y => y.value === x.value.childrenName);
                if (index2 != -1) {
                    this.childrenList.splice(index2, 1);
                }

                index2 = this.parentList.findIndex(y => y.value === x.value.childrenName);
                if (index2 == -1) {
                    const dropDown = new DropDownClass();
                    dropDown.value = x.value.childrenName;
                    dropDown.index = this.parentList.length;
                    dropDown.optionName = x.value.childrenName;
                    dropDown.relationship = x.value.relationship;
                    this.parentList.push(dropDown);
                    this.onRelationshipChange(i);
                }
            }

        })
    }



    onParentChanges(index: number) {
        const selectedRelationship = this.childernsDetailsForm.controls[index]?.get('relationship')?.value;
        if (selectedRelationship !== 'Son' && selectedRelationship !== 'Daughter') {
            const selectedParents = this.childernsDetailsForm.controls[index]?.get('parent')?.value;
            if (selectedParents == this.matterName) {
                this.childernsDetailsForm.controls[index]?.get('parent')?.setValue("");

                this.toast = {
                    message: 'Descendent Cannot be Parents!',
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

        const selectedParents = this.childernsDetailsForm.controls[index]?.get('parent')?.value;
        const childrenName = this.childernsDetailsForm.controls[index]?.get('childrenName')?.value;

        if (selectedParents == childrenName && selectedParents != "") {
            this.childernsDetailsForm.controls[index]?.get('parent')?.setValue("");
            this.toast = {
                message: 'ChildName and ParentName cannot be same!',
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


    addCustomerChildName() {
        const controls = this.childernsDetailsForm.controls;
        this.childrenList = [];
        controls.forEach((x: any, i: number) => {

            if (x.value.dateOfBirth == null || x.value.dateOfBirth == "") {
                return;
            }
            const d = new Date(x.value.dateOfBirth)
            const timeDiff = Math.abs(Date.now() - d.getTime());
            const age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);

            if (isNaN(age)) {
                return;
            }

            if (age < 18) {
                const dropDown = new DropDownClass();
                dropDown.value = x.value.childrenName;
                dropDown.index = i;
                dropDown.optionName = x.value.childrenName;
                this.childrenList.push(dropDown);
            }
        });
    }
    removeCustodian() {
        this.childrenList = [];
        this.surveyModal.decedentHeir.custodians = [];
        const custodianArray = this.surveyModal.decedentHeir.custodians.map((custodian: ICustodianDetailsModel) => this.$fb.group({
            custodianName: custodian.custodianName,
            city: custodian.city,
            state: custodian.state,
            country: custodian.country,
            zipCode: custodian.zipCode,
            streetAddress1: custodian.streetAddress1,
            streetAddress2: custodian.streetAddress2,
            phoneNumber: custodian.phoneNumber,
            childrenName: custodian.childrenName,
            county: [custodian.county],
            relationship: [custodian.relationship],
        }))
        this.decedentHiers.setControl('custodians', this.$fb.array(custodianArray));
    }

    isChildOfSpouseCheckboxVisible(index: number): boolean {
        const selectedRelationship = this.childernsDetailsForm.controls[index]?.get('relationship')?.value;
        // Show "Child of Surviving Spouse" checkbox only if the selected relationship is "Son" or "Daughter"
        return selectedRelationship === 'Son' || selectedRelationship === 'Daughter';
    }


    selectingNonFamilyMember() {
        this.nonFamilyMemebers = this.childrensDuplicate.filter(x => (x.relationship == "Brother" || x.relationship == "Sister" || x.relationship == "Non-Family Member" || x.relationship == "Other Family Member" || x.relationship == "Charitable Trust") && (x.isFamilyMember === null));
        this.childrensDuplicate = this.childrensDuplicate.filter(x => x.relationship != "Brother" && x.relationship != "Sister" && x.relationship != "Non-Family Member" && x.relationship != "Other Family Member" && x.relationship != "Charitable Trust");
    }

    async isFullyAttempted(): Promise<boolean> {
        return this._questionAttempted.checkForDecedentHeirInformation(this.surveyModal.decedentHeir);
    }

    settingValueOfDateOfDeath(i: number) {

        this.spouseDetailsForm.controls[i].get('dateOfDeath')?.patchValue(null);
        const value = this.spouseDetailsForm.controls[i].get('isDeceased')?.value;

        if (value) {


            this.spouseDetailsForm.controls.forEach((control) => {
                control.get("dateOfDeath")?.clearValidators();
                control.get("dateOfDeath")?.updateValueAndValidity();
            });
            this.spouseDetailsForm.updateValueAndValidity();
            this.settingValueInHeirForSurvivingSpouse('add');
        }
        else {

            this.childernsDetailsForm.controls.forEach((control) => {
                control.get("isChildOfSpouse")?.patchValue(null);

            })

            this.spouseDetailsForm.controls.forEach((control) => {
                control.get("dateOfDeath")?.addValidators(Validators.required);
                control.get("dateOfDeath")?.updateValueAndValidity();
            });
            this.spouseDetailsForm.updateValueAndValidity();
            this.settingValueInHeirForSurvivingSpouse('splice');
        }
    }

    async checkingForMatterStage() {

        const isFromLawFirm = localStorage.getItem("isFromLawFirm") == "true";
        const stage = localStorage.getItem("stage");
        const surveyTypeId = localStorage.getItem("surveyTypeId");

        if (stage != 'Opening' && surveyTypeId == 'opening' && !(isFromLawFirm)) {
            this.isContactDisabled = false;
        }
        else {
            this.isContactDisabled = true;
        }
    }


    async gettingValueForFatherMother() {
        if (this.surveyModal.decedentHeir == null) {
            this.surveyModal.decedentHeir = new ISurveyDecedentHeirModel();
        }
        this.childrensDuplicate = this.surveyModal.decedentHeir.childrens;
        this.fatherMotherListInChildrenList = this.surveyModal.decedentHeir.childrens.filter(x => (x.relationship == "Surviving Spouse" || x.relationship == "Other Family Member" || x.relationship == "Charitable Trust" || x.isCharitableTrust));
        this.childrensDuplicate = this.surveyModal.decedentHeir.childrens.filter(x => x.relationship != "Father" && x.relationship != "Mother" && x.relationship != "Surviving Spouse" && x.relationship !== "Other Family Member" && !x.isCharitableTrust);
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


    onCountySelect(spouseDetails: any, index: any, value: any): void {
        this.spouseDetailsForm.controls[index].get('county')?.patchValue(value);
        index.county = spouseDetails;
    }

    onCountySelectChildren(children: any, index: any, value: any, isNonFamilyMember?: boolean): void {
        if (isNonFamilyMember) {
            this.nonFamilyMembersDetails.controls[value].get('county')?.patchValue(children);
            index.county = children;
        } else {
            this.childernsDetailsForm.controls[value].get('county')?.patchValue(children);
            index.county = children;
        }
    }

    onCountySelectCustorian(children: any, index: any, value: any): void {
        this.custodianDetailsForm.controls[value].get('county')?.patchValue(children);
        index.county = children;
    }

    filterFamilyMembers() {
        return this.childernsDetailsForm.controls.filter(control => control.get('isFamilyMember')?.value === null || control.get('isFamilyMember')?.value === true);
    }

    filterNonFamilyMembers() {
        return this.nonFamilyMembersDetails?.controls.filter(control => control.get('isFamilyMember')?.value === false);
    }

    addNonFamilyMemberDetails(isFamilyMember: boolean) {
        this.nonFamilyMembersDetails.push(this.createNonFamilyMemberFormGroupNew(new ISurveySpouseChildernModel()));
        this.nonFamilyMembersDetails.controls.forEach((control) => {
            control.get("childrenName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            // control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            // control.get("dateOfBirth")?.addValidators(Validators.required);
            control.get("relationship")?.addValidators(Validators.required)
            //control.get("parent")?.addValidators(Validators.required)
            // control.get("county")?.addValidators(Validators.required)
            control.get("isFamilyMember")?.setValue(isFamilyMember);
        });
    }

    removeNonFamilyMemberDetails(index: number, event: any) {
        event?.preventDefault();
        this.nonFamilyMembersDetails.removeAt(index);
        this.nonFamilyMembersDetails.controls.forEach((control) => {
            control.get("childrenName")?.clearValidators;
            control.get("streetAddress1")?.clearValidators;
            control.get("country")?.clearValidators;
            control.get("city")?.clearValidators;
            control.get("state")?.clearValidators;
            control.get("zipCode")?.clearValidators;
            control.get("phoneNo")?.clearValidators;
            control.get("dateOfBirth")?.clearValidators;
            control.get("isDeceased")?.clearValidators;
            control.get("isChildOfSpouse")?.clearValidators;
            control.get("relationship")?.clearValidators;
            control.get("parent")?.clearValidators;
            // control.get("county")?.clearValidators;
        });
        this.nonFamilyMembersDetails.controls.forEach((x: any, index: number) => {
            this.onIsMinorLoad(index);
        });
    }

    onNoFamilyMember() {
        const nonFamilyMembersArray = this.decedentHiers.get('nonFamilyMembers') as FormArray;
        while (nonFamilyMembersArray.length !== 0) {
            nonFamilyMembersArray.removeAt(0);
        }
        this.decedentHiers.get('anyNonFamilyMember')?.setValue(false);
    }
    splicingValueOfNonFamilyMember(x: any) {
        const index = this.fatherMotherListInChildrenList.indexOf(x);
        this.fatherMotherListInChildrenList.splice(index, 1);
    }

    makingSurvivingSpouseAtTopOfList(childrensDuplicate: ISurveySpouseChildernModel[]) {
        const isSurvivingSpousePresent = childrensDuplicate.some(x => x.relationship === "Surviving Spouse");

        if (!isSurvivingSpousePresent) {
            return;
        }

        childrensDuplicate.sort((a, b) => {
            if (a.relationship === "Surviving Spouse") {
                return -1; // Move "Surviving Spouse" to the top
            } else if (b.relationship === "Surviving Spouse") {
                return 1; // Move "Surviving Spouse" to the top
            } else {
                return 0; // Keep the order of other items unchanged
            }
        });
    }

    onNonFamilyMemberMinor(index: number, event: any) {
        if (!event.checked) {
            this.nonFamilyMembersDetails.controls[index]?.get('dateOfBirth')?.setValue(null);
        }
    }

    onNonFamilyMemberDateChange(index: number, event: any) {
        if (event.code == "Enter") {
            return;
        }

        const d = new Date(this.nonFamilyMembersDetails.controls[index]?.get('dateOfBirth')?.value)
        const timeDiff = Math.abs(Date.now() - d.getTime());
        const age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);

        if (isNaN(age)) {
            return;
        }

        if (age > 18) {
            this.nonFamilyMembersDetails.controls[index]?.get('isMinor')?.setValue(false);
        }
        else {
            this.nonFamilyMembersDetails.controls[index]?.get('isMinor')?.setValue(true);
        }
    }

    migratingDataForMotherAndFather() {
        this.surveyModal.decedentHeir.childrens.forEach((x: ISurveySpouseChildernModel) => {
            if (x.relationship == "Father" || x.relationship == "Mother") {
                x.isFamilyMember = false;
            }
        });
    }

    private createNonFamilyMemberFormGroupNew(childern: ISurveySpouseChildernModel): FormGroup {
        return this.$fb.group({
            childrenName: [childern.childrenName],
            phoneNo: [childern.phoneNo],
            dateOfBirth: [childern.dateOfBirth],
            isDeceased: [childern.isDeceased],
            isChildOfSpouse: [childern.isChildOfSpouse],
            isMinor: [childern.isMinor],
            streetAddress1: [childern.streetAddress1],
            streetAddress2: [childern.streetAddress2],
            state: [childern.state ? childern.state : 'OH'],
            country: ['US'],
            zipCode: [childern.zipCode],
            city: [childern.city],
            addressType: [childern.addressType],
            isPrimary: [childern.isPrimary],
            isBenefiaciary: [childern.isBenefiaciary],
            isFamilyMember: [childern.isFamilyMember],
            relationship: [childern.relationship],
            otherRelationship: [childern.otherRelationship],
            county: [childern.county ? childern.county : 'Franklin'],
            openingSurveyWaiver: [childern?.openingSurveyWaiver],
            inventorySurveyWaiver: [childern?.inventorySurveyWaiver],
            accountingSurveyWaiver: [childern?.accountingSurveyWaiver],
        });
    }


    settingValueInHeirForSurvivingSpouse(action: string) {
        const isSurvivingSpousePresent = this.fatherMotherListInChildrenList.some(x => x.relationship === "Surviving Spouse");

        if (action == 'add') {
            if (this.spouseDetailsForm.value.length == 0) {
                return;
            }
            if (this.fatherMotherListInChildrenList.length > 0 && !isSurvivingSpousePresent && this.spouseDetailsForm.value.length > 0)
                this.fatherMotherListInChildrenList.push({
                    childrenName: this.spouseDetailsForm.value[0].spouseName,
                    addressType: this.spouseDetailsForm.value[0].addressType,
                    city: this.spouseDetailsForm.value[0].city,
                    country: this.spouseDetailsForm.value[0].country,
                    dateOfBirth: null,
                    isBenefiaciary: false,
                    isChildOfSpouse: false,
                    isDeceased: this.spouseDetailsForm.value[0].isDeceased,
                    isPrimary: undefined,
                    parent: undefined,
                    phoneNo: "",
                    relationship: "Surviving Spouse",
                    state: this.spouseDetailsForm.value[0].state,
                    streetAddress1: this.spouseDetailsForm.value[0].streetAddress1,
                    streetAddress2: undefined,
                    zipCode: this.spouseDetailsForm.value[0].zipCode,
                    isMinor: false,
                    county: '',
                    openingSurveyWaiver: null,
                    inventorySurveyWaiver: null,
                    accountingSurveyWaiver: null
                })
        }

        else if (action == 'splice') {
            if (this.fatherMotherListInChildrenList.length > 0 && isSurvivingSpousePresent) {
                const survivingSpouse = this.fatherMotherListInChildrenList.filter((x: any) => x.relationship == "Surviving Spouse");
                if (survivingSpouse != null && survivingSpouse.length > 0) {
                    const index = this.fatherMotherListInChildrenList.indexOf(survivingSpouse[0]);
                    if (index != -1)
                        this.fatherMotherListInChildrenList.splice(index, 1);
                }
            }
        }

        else if (action == 'update') {
            if (this.spouseDetailsForm.value.length == 0) {
                return;
            }
            const survivingSpouseDetails = this.fatherMotherListInChildrenList.filter((x: any) => x.relationship === "Surviving Spouse");
            if (survivingSpouseDetails.length > 0) {
                survivingSpouseDetails[0].childrenName = this.spouseDetailsForm.value[0].spouseName;
                survivingSpouseDetails[0].addressType = this.spouseDetailsForm.value[0].addressType;
                survivingSpouseDetails[0].city = this.spouseDetailsForm.value[0].city;
                survivingSpouseDetails[0].country = this.spouseDetailsForm.value[0].country;
                survivingSpouseDetails[0].dateOfBirth = null;
                survivingSpouseDetails[0].isChildOfSpouse = false;
                survivingSpouseDetails[0].isDeceased = this.spouseDetailsForm.value[0].isDeceased;
                survivingSpouseDetails[0].isPrimary = undefined;
                survivingSpouseDetails[0].parent = undefined;
                survivingSpouseDetails[0].phoneNo = "";
                survivingSpouseDetails[0].relationship = "Surviving Spouse";
                survivingSpouseDetails[0].state = this.spouseDetailsForm.value[0].state;
                survivingSpouseDetails[0].streetAddress1 = this.spouseDetailsForm.value[0].streetAddress1;
                survivingSpouseDetails[0].streetAddress2 = undefined;
                survivingSpouseDetails[0].zipCode = this.spouseDetailsForm.value[0].zipCode;
                survivingSpouseDetails[0].isMinor = false;
                survivingSpouseDetails[0].county = '';
            }
            else {
                if (!this.spouseDetailsForm.value[0].isDeceased) {

                    this.fatherMotherListInChildrenList.push({
                        childrenName: this.spouseDetailsForm.value[0].spouseName,
                        addressType: this.spouseDetailsForm.value[0].addressType,
                        city: this.spouseDetailsForm.value[0].city,
                        country: this.spouseDetailsForm.value[0].country,
                        dateOfBirth: null,
                        isBenefiaciary: false,
                        isChildOfSpouse: false,
                        isDeceased: this.spouseDetailsForm.value[0].isDeceased,
                        isPrimary: undefined,
                        parent: undefined,
                        phoneNo: "",
                        relationship: "Surviving Spouse",
                        state: this.spouseDetailsForm.value[0].state,
                        streetAddress1: this.spouseDetailsForm.value[0].streetAddress1,
                        streetAddress2: undefined,
                        zipCode: this.spouseDetailsForm.value[0].zipCode,
                        isMinor: false,
                        county: '',
                        openingSurveyWaiver: null,
                        inventorySurveyWaiver: null,
                        accountingSurveyWaiver: null

                    })
                }
            }
        }
    }


    changesInSpouseNameForInventorySurveyUserInterview(action: string) {



        let isValueChanged = false;
        if (this.oldSpouseData.length == 0) {
            return;
        }

        if (action == 'update') {
            if (this.spouseDetailsForm.value.length == 0) {
                return;
            }
            const waiverOfNoticeOfHearing = this.inventorySurveyModal.inventoryClientDetails?.waiverOfNoticeOfHearing.filter((x: any) => x == this.oldSpouseData[0].spouseName);
            if (waiverOfNoticeOfHearing != null && waiverOfNoticeOfHearing.length > 0 && this.inventorySurveyModal.inventoryClientDetails?.waiverOfNoticeOfHearing.length > 0) {
                const isEntitledToAdministerIndex = this.inventorySurveyModal.inventoryClientDetails?.waiverOfNoticeOfHearing.indexOf(waiverOfNoticeOfHearing[0]);
                if (isEntitledToAdministerIndex != -1) {
                    isValueChanged = true;
                    this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing[isEntitledToAdministerIndex] = this.spouseDetailsForm.value[0].spouseName;
                }
            }


            const transferPersonList = this.inventorySurveyModal.inventoryClientDetails?.transferPersonList.filter((x: any) => x == this.oldSpouseData[0].spouseName);
            if (transferPersonList != null && transferPersonList.length > 0 && this.inventorySurveyModal.inventoryClientDetails?.transferPersonList.length > 0) {
                const isEntitledToAdministerIndex = this.inventorySurveyModal.inventoryClientDetails?.transferPersonList.indexOf(transferPersonList[0]);
                if (isEntitledToAdministerIndex != -1) {
                    isValueChanged = true;
                    this.inventorySurveyModal.inventoryClientDetails.transferPersonList[isEntitledToAdministerIndex] = this.spouseDetailsForm.value[0].spouseName;
                }
            }
        }

        else if (action == 'splice') {
            const waiverOfNoticeOfHearing = this.inventorySurveyModal.inventoryClientDetails?.waiverOfNoticeOfHearing.filter((x: any) => x == this.oldSpouseData[0].spouseName);
            if (waiverOfNoticeOfHearing != null && waiverOfNoticeOfHearing.length > 0 && this.inventorySurveyModal.inventoryClientDetails?.waiverOfNoticeOfHearing.length > 0) {
                const isEntitledToAdministerIndex = this.inventorySurveyModal.inventoryClientDetails?.waiverOfNoticeOfHearing.indexOf(waiverOfNoticeOfHearing[0]);
                if (isEntitledToAdministerIndex != -1) {
                    isValueChanged = true;
                    this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.splice(isEntitledToAdministerIndex, 1);
                }
            }


            const transferPersonList = this.inventorySurveyModal.inventoryClientDetails?.transferPersonList.filter((x: any) => x == this.oldSpouseData[0].spouseName);
            if (transferPersonList != null && transferPersonList.length > 0 && this.inventorySurveyModal.inventoryClientDetails?.transferPersonList.length > 0) {
                const isEntitledToAdministerIndex = this.inventorySurveyModal.inventoryClientDetails?.transferPersonList.indexOf(transferPersonList[0]);
                if (isEntitledToAdministerIndex != -1) {
                    isValueChanged = true;
                    this.inventorySurveyModal.inventoryClientDetails.transferPersonList.splice(isEntitledToAdministerIndex, 1);
                }
            }
        }

        if (isValueChanged) {
            this.saveInventorySurveyByFetch();
        }
    }

    changesInSpouseNameForOpeningSurveyUserInterview(action: string) {



        // Checking Value For Waiver Details in Opening Survey User Interview

        if (action == 'update') {
            if (this.oldSpouseData.length == 0) {
                if (this.spouseDetailsForm.controls.length == 0) {
                    return;
                }
                this.oldSpouseData = this.spouseDetailsForm.value;
            }
            const isWaiverDetails = this.surveyModal.openingClientDetails?.waiverDetails.filter((x: any) => x.childrenName == this.oldSpouseData[0].spouseName);
            if (isWaiverDetails.length > 0 && this.spouseDetailsForm.value.length > 0) {
                isWaiverDetails.forEach((x: any) => {
                    x.childrenName = this.spouseDetailsForm.value[0].spouseName;
                    x.address = this.spouseDetailsForm.value[0].streetAddress1;
                    x.city = this.spouseDetailsForm.value[0].city;
                    x.state = this.spouseDetailsForm.value[0].state;
                    x.zipCode = this.spouseDetailsForm.value[0].zipCode;
                })
            }

            const isEntitledToAdminister = this.surveyModal.openingClientDetails?.isPersonEntitledToAdminister.filter((x: any) => x == this.oldSpouseData[0].spouseName);
            if (isEntitledToAdminister != null && isEntitledToAdminister.length > 0 && this.surveyModal.openingClientDetails?.isPersonEntitledToAdminister.length > 0) {
                const isEntitledToAdministerIndex = this.surveyModal.openingClientDetails?.isPersonEntitledToAdminister.indexOf(isEntitledToAdminister[0]);
                if (isEntitledToAdministerIndex != -1) {
                    this.surveyModal.openingClientDetails.isPersonEntitledToAdminister[isEntitledToAdministerIndex] = this.spouseDetailsForm.value[0].spouseName;
                }
            }

            const waiversOfNoticeOfProbatePresent = this.surveyModal.openingClientDetails?.waiversOfNoticeOfProbateOfWill.filter((x: any) => x == this.oldSpouseData[0].spouseName);
            if (waiversOfNoticeOfProbatePresent != null && waiversOfNoticeOfProbatePresent.length > 0 && this.surveyModal.openingClientDetails?.waiversOfNoticeOfProbateOfWill.length > 0) {
                const waiversOfNoticeOfProbatePresentIndex = this.surveyModal.openingClientDetails?.waiversOfNoticeOfProbateOfWill.indexOf(isEntitledToAdminister[0]);
                if (waiversOfNoticeOfProbatePresentIndex != -1) {
                    this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill[waiversOfNoticeOfProbatePresentIndex] = this.spouseDetailsForm.value[0].spouseName;
                }
            }
        }
        else if (action == 'splice') {


            if (this.oldSpouseData.length == 0) {
                if (this.spouseDetailsForm.controls.length == 0) {
                    return;
                }
                this.oldSpouseData = this.spouseDetailsForm.value;
            }

            const isWaiverDetails = this.surveyModal.openingClientDetails?.waiverDetails.filter((x: any) => x.childrenName == this.oldSpouseData[0].spouseName);
            if (isWaiverDetails.length > 0) {
                const isWaiverDetailsIndex = this.surveyModal.openingClientDetails?.waiverDetails.indexOf(isWaiverDetails[0]);
                this.surveyModal.openingClientDetails?.waiverDetails.splice(isWaiverDetailsIndex, 1);
            }

            const isEntitledToAdminister = this.surveyModal.openingClientDetails?.isPersonEntitledToAdminister.filter((x: any) => x == this.oldSpouseData[0].spouseName);
            if (isEntitledToAdminister != null && isEntitledToAdminister.length > 0 && this.surveyModal.openingClientDetails?.isPersonEntitledToAdminister.length > 0) {
                const isEntitledToAdministerIndex = this.surveyModal.openingClientDetails?.isPersonEntitledToAdminister.indexOf(isEntitledToAdminister[0]);
                if (isEntitledToAdministerIndex != -1) {
                    this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.splice(isEntitledToAdministerIndex, 1);
                }
            }

            const waiversOfNoticeOfProbatePresent = this.surveyModal.openingClientDetails?.waiversOfNoticeOfProbateOfWill.filter((x: any) => x == this.oldSpouseData[0].spouseName);
            if (waiversOfNoticeOfProbatePresent != null && waiversOfNoticeOfProbatePresent.length > 0 && this.surveyModal.openingClientDetails?.waiversOfNoticeOfProbateOfWill.length > 0) {
                const waiversOfNoticeOfProbatePresentIndex = this.surveyModal.openingClientDetails?.waiversOfNoticeOfProbateOfWill.indexOf(isEntitledToAdminister[0]);
                if (waiversOfNoticeOfProbatePresentIndex != -1) {
                    this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.splice(waiversOfNoticeOfProbatePresentIndex, 1);
                }
            }
        }
    }

    async saveInventorySurveyByFetch() {


        const model = this.inventorySurveyModal;
        // If decedent heir not married in opening survey, reset spouse-related inventory fields
        if (!this.surveyModal.decedentHeir?.isMarried) {
            if (model.inventoryClientDetails) {
                model.inventoryClientDetails.allowanceAmountForSurvivingAuto = null;
                model.inventoryClientDetails.allowanceAmountForSurvivingManual = null;
                model.inventoryClientDetails.doesVehicleTransferedWithSpouse = null;
                model.inventoryClientDetails.isFiduciaryAlsoSurvivingSpouse = null;
                model.inventoryClientDetails.isLowestValueVehicle = null;
            }
        } else {
            // If spouse is deceased, reset spouse-related inventory fields
            if (this.isSpouseDeceased()) {
                if (model.inventoryClientDetails) {
                    model.inventoryClientDetails.allowanceAmountForSurvivingAuto = null;
                    model.inventoryClientDetails.allowanceAmountForSurvivingManual = null;
                    model.inventoryClientDetails.doesVehicleTransferedWithSpouse = null;
                    model.inventoryClientDetails.isFiduciaryAlsoSurvivingSpouse = null;
                    model.inventoryClientDetails.isLowestValueVehicle = null;
                }
            }
        }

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
            const customEvent = new CustomEvent('surveyUpdated', {
                detail: {
                    selectedRoute: 'opening-heirs',
                    isNavigateToNext: true
                }
            });
            window.dispatchEvent(customEvent);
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



    async saveAccountingSurveyByFetch() {


        const model = this.accoutningSurveyModal;

        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId
            },
            body: JSON.stringify({
                query: SAVE_ACCOUTNING_SURVERY,
                variables: {
                    parameter: model,
                },
            })

        })
        const rsponseBody = await response.json();
        if (rsponseBody.data != null) {
            this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
            const customEvent = new CustomEvent('surveyUpdated', {
                detail: {
                    selectedRoute: 'opening-heirs',
                    isNavigateToNext: true
                }
            });
            window.dispatchEvent(customEvent);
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

    isMatterUnMarriedOrSpouseDeceased(): boolean {

        if (!this.decedentHiers?.value?.isMarried) {
            return true;
        }

        else if (this.decedentHiers?.value?.isMarried && this.spouseDetailsForm.value[0].isDeceased) {
            return true;
        }

        return false;
    }




    isSpouseDeceased() {
        if (this.spouseDetailsForm.value.length > 0) {
            return this.spouseDetailsForm.value[0].isDeceased;
        }
        return false;
    }

    get totalHeirsCount(): number {
        const childrenCount = this.decedentHiers?.get('childrens')?.value?.length || 0;
        const nonFamilyCount = this.decedentHiers?.get('nonFamilyMembers')?.value?.length || 0;
        return childrenCount + nonFamilyCount;
    }

    get canAddMoreHeirs(): boolean {
        return this.totalHeirsCount < 40;
    }



    migrateWaiverOfNoticeData() {

        if (this.surveyModal.decedentHeir != null) {
            this.surveyModal.decedentHeir.childrens = this._genericService.settingAllValueToFalse(this.surveyModal.decedentHeir.childrens);

            // Logic For Question 8 Migration
            this._genericService.setRelationshipFromChildrenList(this.surveyModal.openingClientDetails?.waiverDetails, this.surveyModal.decedentHeir.childrens)
            let childrenList = this._genericService.getChildrenListFromWaiverList2(this.surveyModal.openingClientDetails?.waiverDetails, this.surveyModal.decedentHeir.childrens);
            this._genericService.settingBooleanValueForWaiverList('isWaiverOfNotice', childrenList);
            //this.surveyModal.openingClientDetails.waiverDetails = this._genericService.removingDataWhichAreFromHeir(this.surveyModal.openingClientDetails.waiverDetails, this.surveyModal.decedentHeir.childrens);

            // Logic For Question 10 Migration
            childrenList = this._genericService.getChildrenListFromWaiverList(this.surveyModal.openingClientDetails?.isPersonEntitledToAdminister, this.surveyModal.decedentHeir.childrens);
            this._genericService.settingBooleanValueForWaiverList('isWaiverOfRightToAdminister', childrenList);
            //this.surveyModal.openingClientDetails.isPersonEntitledToAdminister = this._genericService.removingDataForAdministerWhichAreFromHeir(this.surveyModal.openingClientDetails.isPersonEntitledToAdminister, this.surveyModal.decedentHeir.childrens);


            // Logic For Question 11 Migration
            childrenList = this._genericService.getChildrenListFromWaiverList(this.surveyModal.openingClientDetails?.waiversOfNoticeOfProbateOfWill, this.surveyModal.decedentHeir.childrens);
            this._genericService.settingBooleanValueForWaiverList('isWaiverOfNoticeOfProbateWill', childrenList);
            //this.surveyModal.openingClientDetails.isPersonEntitledToAdminister = this._genericService.removingDataForAdministerWhichAreFromHeir(this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill, this.surveyModal.decedentHeir.childrens);

            // Logic For Question 6 Inventory Migration
            childrenList = this._genericService.getChildrenListFromWaiverList(this.inventorySurveyModal?.inventoryClientDetails.waiverOfNoticeOfHearing, this.surveyModal.decedentHeir.childrens);
            // this._genericService.settingBooleanValueForWaiverListGeneric('inventorySurveyWaiver', 'isWaiverOfNoticeOfProbateWill', childrenList);
            // this.inventorySurveyModal.inventoryClientDetails.waiverOfNoticeOfHearing = this._genericService.removingDataForAdministerWhichAreFromHeir(this.inventorySurveyModal?.inventoryClientDetails.waiverOfNoticeOfHearing, this.surveyModal.decedentHeir.childrens);


            // Logic For Question 6 Accounting Migration
            childrenList = this._genericService.getChildrenListForAccountingFromWaiverList(this.accoutningSurveyModal?.disbursements.otherDistributionToBeneficiaries, this.surveyModal.decedentHeir.childrens);
            // this._genericService.settingBooleanValueForWaiverListGeneric('accountingSurveyWaiver', 'isWaiverOfNoticeOfProbateWill', childrenList);
            //this.accoutningSurveyModal?.disbursements.otherDistributionToBeneficiaries = this._genericService.removingDataForAdministerWhichAreFromHeir(this.accoutningSurveyModal?.disbursements.otherDistributionToBeneficiaries, this.surveyModal.decedentHeir.childrens);

        }
    }


    makingOpeningSurveyWaiverDataNull() {
        this._genericService.setOpeningSurveyWaiverNullForDeceased(this.surveyModal.decedentHeir.childrens);
    }





    isSurvivingSpousePresentAndAlive(): boolean {
        // Check in spouseDetailsForm (FormArray)
        if (this.spouseDetailsForm && this.spouseDetailsForm.length > 0) {
            const spouse = this.spouseDetailsForm.at(0).value;
            return spouse && spouse.isDeceased === false;
        }
        // Fallback: check in surveyModal.decedentHeir.spouseDetails (plain object)
        if (this.surveyModal.decedentHeir && Array.isArray(this.surveyModal.decedentHeir.spouseDetails)) {
            const spouse = this.surveyModal.decedentHeir.spouseDetails[0];
            return spouse && spouse.isDeceased === false;
        }
        return false;
    }

    isSurvivingSpousePresent(): boolean {
        // Check in spouseDetailsForm (FormArray)
        if (this.spouseDetailsForm && this.spouseDetailsForm.length > 0) {
            const spouse = this.spouseDetailsForm.at(0).value;
            return spouse && spouse.isDeceased === false;
        }
        // Fallback: check in surveyModal.decedentHeir.spouseDetails (plain object)
        return false;
    }


    checkingForCustodianData() {
        // Build a set of valid children names from this.childrenList
        const validChildrenNames = new Set(
            (this.childrenList || [])
                .map(child => child.optionName)
                .filter(name => !!name)
        );

        // Iterate over each custodian form control
        this.custodianDetailsForm.controls.forEach((control) => {
            const childrenName = control.get('childrenName')?.value;
            if (childrenName && !validChildrenNames.has(childrenName)) {
                // childrenName is NOT present in this.childrenList
                // Example: set an error on the form control
                control?.get('childrenName')?.setValue("");
                this.custodianDetailsForm.updateValueAndValidity();
                // Or handle as needed (e.g., show a warning, collect invalid names, etc.)
                // console.warn(`Custodian child "${childrenName}" is not present in childrenList`);
            }
        });
    }



    updateChildernDetailsAfterUpdate() {
        const childArray = this.childrenDataDuplicate?.map((childern: any) => this.$fb.group({
            childrenName: [childern.childrenName, [Validators.required]],
            phoneNo: [childern.phoneNo],
            dateOfBirth: [childern.dateOfBirth],
            isDeceased: [childern.isDeceased],
            isChildOfSpouse: [childern.isChildOfSpouse],
            isMinor: [childern.isMinor],
            streetAddress1: [childern.streetAddress1, [Validators.required]],
            streetAddress2: [childern.streetAddress2],
            state: [childern.state, [Validators.required]],
            country: [childern.country, [Validators.required]],
            zipCode: [childern.zipCode, [ZipcodeValidators.zipcode(true)]],
            city: [childern.city, [Validators.required]],
            addressType: [childern.addressType],
            isPrimary: [childern.isPrimary],
            isBenefiaciary: [childern.isBenefiaciary],
            otherRelationship: [childern.otherRelationship],
            isFamilyMember: [childern.isFamilyMember],
            relationship: [childern.relationship],
            parent: [childern.parent],
            county: [childern.county],
            openingSurveyWaiver: [childern?.openingSurveyWaiver],
            inventorySurveyWaiver: [childern?.inventorySurveyWaiver],
            accountingSurveyWaiver: [childern?.accountingSurveyWaiver],

        }));
        this.decedentHiers.setControl('childrens', this.$fb.array(childArray));

        this.childernsDetailsForm.controls.forEach((control) => {
            control.get("childrenName")?.addValidators(Validators.required);
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("country")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("state")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(ZipcodeValidators.zipcode(true));
            control.get("isDeceased")?.addValidators(Validators.required);
            //control.get("isChildOfSpouse")?.addValidators(Validators.required);
            control.get("relationship")?.addValidators(Validators.required);
            control.get("parent")?.addValidators(Validators.required);
        });

        childArray.forEach((x: any, i: number) => {
            this.onRelationshipChangeEdited(i);
        })
    }


    removeValidation(index: number) {
        const control = this.nonFamilyMembersDetails.controls[index];
        var otherRelationship = control.get("relationship")?.value;

        if (otherRelationship !== "Other") {
            control.get("otherRelationship")?.removeValidators([Validators.required]);
            control.get("otherRelationship")?.setValue(null);
        } else {
            control.get("otherRelationship")?.addValidators([Validators.required]);
        }
        control.get("otherRelationship")?.updateValueAndValidity();
    }

    checkForSecondQuestion() {
        this.decedentHiers.get('anyChildren')?.valueChanges.subscribe((value: any) => {
            if (value === true || value === 'true' || value === 'Yes') {
                // Hide fourth question (handled in template with a flag)
                this.isQuestionTwoAttempted = true;
                // Clear all data of 4th question
                const nonFamilyMembersArray = this.decedentHiers.get('nonFamilyMembers') as FormArray;
                while (nonFamilyMembersArray && nonFamilyMembersArray.length > 0) {
                    nonFamilyMembersArray.removeAt(0);
                }
                this.decedentHiers.get('anyNonFamilyMember')?.setValue(false, { emitEvent: false });
            } else {
                const vehicalDetailsArray2 = this.decedentHiers.get(`custodians`) as FormArray;
                while (vehicalDetailsArray2.length > 0) {
                    vehicalDetailsArray2.removeAt(0);
                    this.addCustomerChildName();
                }
                this.isQuestionTwoAttempted = false;
            }
        });

        if (this.surveyModal.decedentHeir.anyChildren) {
            this.isQuestionTwoAttempted = true;
            const nonFamilyMembersArray = this.decedentHiers.get('nonFamilyMembers') as FormArray;
            while (nonFamilyMembersArray && nonFamilyMembersArray.length > 0) {
                nonFamilyMembersArray.removeAt(0);
            }
        }
        else {
            this.isQuestionTwoAttempted = false;
            const vehicalDetailsArray2 = this.decedentHiers.get(`custodians`) as FormArray;
            while (vehicalDetailsArray2.length > 0) {
                vehicalDetailsArray2.removeAt(0);
                this.addCustomerChildName();
            }
            this.surveyModal.decedentHeir.custodians = [];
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