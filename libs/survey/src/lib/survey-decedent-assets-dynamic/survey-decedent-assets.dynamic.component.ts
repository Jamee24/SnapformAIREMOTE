/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatChipEditedEvent, MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { VechileDetailComponent } from '../components/vechile-detail/vechile-detail.component';
import { FormBuilderComponent } from '../controls/form-builder.component';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { SAVE_INVENTORY_SURVERY, SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { AttachmentType } from '../model/AttachmentType';
import { Frequency, IAttachment, IDownloadModel, IInventorySurveyDecedentDeptModel, IInventorySurveyModel, IS3BucketModel, ISurveryVehicalDetailsModel, ISurveyBankDetailsModel, ISurveyBusinessDetailsModel, ISurveyDecedentAssetsModel, ISurveyExpectedDetailsModel, ISurveyExpectedIncomeDetailsModel, ISurveyInsuranceDetailsModel, ISurveyInventoryClientDetail, ISurveyInvestmentDetailsModel, ISurveyModel, ISurveyRealEstateDetailsModel, ISurveyUnCashedDetailsModel, ISurveyValuableDetailsModel } from '../model/api.interface';
import { LoaderService } from '../service/loader.service';
import { SurveyService } from '../service/survey.service';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { UploadService } from '../service/upload.service';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';
import { MatDialog } from '@angular/material/dialog';
import { QuestionAttemptedService } from '../service/question-attempted.service';
import { TangableService } from '../service/tangable.service';
import { SearchableDropdownComponent } from '../searchable-dropdown/searchable-dropdown.component';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';

@Component({
    selector: 'app-survey-decedent-assets-dynamic',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule,
        FormBuilderComponent, MatDatepickerModule, VechileDetailComponent,
        MatChipsModule, MatIconModule, MatFormFieldModule, FileUploadComponent, NgxDocViewerModule, SearchableDropdownComponent],
    templateUrl: './survey-decedent-assets.component.html',
    styleUrls: ['./survey-decedent-assets.component.scss'],
    providers: [CurrencyPipe, DatePipe]
})

export class SurveyDecedentAssetsDynamicComponent implements OnInit {
    countyList: OptionList[] = [];
    @ViewChild('valueField') valueField!: ElementRef
    isContactDisabled: boolean;
    @Input() s3BucketModel = {} as IS3BucketModel;
    fileListToBeReturnedForRetirement: IAttachment[];
    fileListToBeReturnedForRealEstate: IAttachment[];
    toast: any;
    format: string;
    vehicleDocumentType: string;
    realEstateDocumentType: string;
    vehicleDocumentName: string;
    year: number;
    apiUrl!: string;
    isSubmitted: boolean;
    addOnBlur = false;
    @Output() emitStepComplete = new EventEmitter<number>();
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() activeStep = 0;
    @Input() stepTitle = '';
    @Input() surveyModal = {} as ISurveyModel;
    @Input() inventorySurveyModal = {} as IInventorySurveyModel;
    @Input() hasDecendentAssets = false;
    @Input() hasdecedentHeirs = false;
    @Input() isReadOnlyMode = false;
    vehicalsInfoData: ISurveyDecedentAssetsModel = new ISurveyDecedentAssetsModel();
    nonRentalInfoData: ISurveyExpectedIncomeDetailsModel = new ISurveyExpectedIncomeDetailsModel();
    decedentForm!: FormGroup;
    maxDate: Date;
    coownersList: string[] = [];
    isDataSaved: boolean;
    isFormValid: boolean;
    separatorKeysCodes: number[] = [13, 188];
    tenantId: string;
    yearList: number[] = [];
    name: string;

    constructor(private $fb: FormBuilder, private surveyService: SurveyService, private loader: LoaderService,
        private currencyPipe: CurrencyPipe, private toastr: ToastrService, private _uploadService: UploadService, private dialog: MatDialog, private _questionAttempted: QuestionAttemptedService
        , private tangableService: TangableService, private datePipe: DatePipe, private _dateUtils: DateUtilsService
    ) {
        this.fileListToBeReturnedForRetirement = [];
        this.fileListToBeReturnedForRealEstate = [];
        this.format = "image/png, image/gif, image/jpeg, .pdf, .docx,.doc,image/png, image/gif, image/jpeg, .pdf, .docx,.doc,application/pdf";
        this.isSubmitted = false;
        this.isDataSaved = false;
        this.isFormValid = false;
        this.maxDate = new Date();
        this.tenantId = '';
        this.year = 2025;
        this.vehicleDocumentName = "Vehicle_Document";
        this.vehicleDocumentType = AttachmentType.VehicleType;
        this.realEstateDocumentType = AttachmentType.RealEstateType;
        this.name = '';
        this.isContactDisabled = false;
    }

    decimalFilter(event: any) {
        const reg = /^-?\d*(\.\d{0,2})?$/;
        const input = event.target.value + String.fromCharCode(event.charCode);

        if (!reg.test(input)) {
            event.preventDefault();
        }
    }

    ngOnInit(): void {
        this.countyNameDropDown();
        this.fileListToBeReturnedForRetirement = [];
        const matterName = localStorage.getItem('matterName');
        this.name = matterName + "_VehicleType";
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
        this.createDescentForm();
        this.gettingYearValues();
        this.checkingForMatterStage();
    }

    createDescentForm() {
        this.decedentForm = this.$fb.group({
            isNonRentalIncome: [''],
            anyPaidVehical: [''],
            anyRealEstate: [''],

            anyJointBankAccount: [null],
            anyUncashedChecks: [null],
            anyOwnBusiness: [null],
            anyInvestments: [null],
            anyLifeInsurancePolicies: [null],
            anyValuableProperty: [null],
            anyExpectedMoney: [],
            vehicalDetails: this.$fb.array([]),
            vehicalUserInterview: [null],
            propertySaleLocations: [null],
            realEstates: this.$fb.array([]),
            bankDetails: this.$fb.array([]),
            uncashedCheckDetails: this.$fb.array([]),
            ownBusinessDetails: this.$fb.array([]),
            investmentDetails: this.$fb.array([]),
            lifeInsurancePolicies: this.$fb.array([]),
            valuablePersonalProperties: this.$fb.array([]),
            expectedMoneyDetails: this.$fb.array([]),
            nonRentalIncomes: this.$fb.array([]),
            distributionInKindUserInterview: [null],
        });

        this.populateVehicalDetails();
        this.updateVehicalDetails();

        this.populateRealStatesDetails();
        this.updateRealDetails();

        this.populateBankStatesDetails();
        this.updateBankDetails();

        this.populateUnCheckedDetails();
        this.updateUnCashedDetails();

        this.populateBusinessDetails();
        this.updatebusinessDetails();

        this.populateInvestmentDetails();
        this.updateInvestDetails();

        this.populateLifeInsuranceDetails();
        this.updateInsuranceDetails();

        this.populatePersonalDetails();
        this.updatePersonalDetails();


        this.populateExpectedDetails();
        this.updateExpectedDetails();

        this.populateIncomeDetails();
        this.updateIncomeDetails();

        this.checkVehicleSaveAsDraft();
        this.checkRealEstateSaveAsDraft();
        this.checkNonRentalSaveAsDraft();
        this.checkBankSaveAsDraft();
        this.checkUncashedSaveAsDraft();
        this.checkBusinessSaveAsDraft();
        this.checkInvestmentSaveAsDraft();
        this.checkInsuranceSaveAsDraft();
        this.checkPersonalSaveAsDraft();
        this.checkExpectedSaveAsDraft();
    }

    validation_edumessage = {
        schoolName: [{ type: 'required', message: 'School Name is required' }],
        degree: [{ type: 'required', message: 'Degree is required' }],
        startDt: [{ type: 'required', message: 'Start Date is required' }]
    };

    /////vechialDetailsForm////////////////////////////
    private populateVehicalDetails() {
        this.vehicalsInfoData.vehicalDetails.map(Vehicle => this.createVehicalFormGroup(Vehicle));
        const formArray = this.decedentForm.get('vehicalDetails') as FormArray;
        this.decedentForm.setControl('vehicalDetails', formArray);
    }

    // Helper method to create a FormGroup for a single vehicalDetails item
    private createVehicalFormGroup(Vehicle: ISurveryVehicalDetailsModel): FormGroup {
        return this.$fb.group({
            type: [Vehicle.type],
            year: [Vehicle.year],
            make: [Vehicle.make],
            model: [Vehicle.model],
            mileage: [Vehicle.mileage],
            condition: [Vehicle.condition],
            bodyType: [Vehicle.bodyType],
            length: [Vehicle.length],
            titleNo: [Vehicle.length],
            serialNo: [Vehicle.serialNo],
            color: [Vehicle.color],
            blueBook: [Vehicle.blueBook],
            savedFrom: [Vehicle.savedFrom],
            vehicalAttachments: [Vehicle.vehicalAttachments],
            isLowestValuedVehical: [Vehicle.isLowestValuedVehical],
            isVehicleTransferredToSpouse: [Vehicle.isVehicleTransferredToSpouse],
            appraised: [Vehicle.appraised],
            vehicleAssetTransferring: [Vehicle.vehicleAssetTransferring],
            assetTransferringStatus: [Vehicle.assetTransferringStatus],
            isDrafted: [Vehicle.isDrafted],
            isAssetFiled: [Vehicle.isAssetFiled],
            filedDate: [Vehicle.filedDate],
        });
    }

    private createVehicalFormGroupNew(Vehicle: ISurveryVehicalDetailsModel): FormGroup {
        return this.$fb.group({
            type: [Vehicle.type, [Validators.required]],
            year: [Vehicle.year, [Validators.required]],
            make: [Vehicle.make, [Validators.required]],
            model: [Vehicle.model],
            mileage: [Vehicle.mileage],
            condition: [Vehicle.condition],
            bodyType: [Vehicle.bodyType],
            length: [Vehicle.length],
            titleNo: [Vehicle.length],
            serialNo: [Vehicle.serialNo],
            color: [Vehicle.color],
            blueBook: [Vehicle.blueBook],
            savedFrom: ['OpeningSurvey'],
            vehicalAttachments: [Vehicle.vehicalAttachments],
            isLowestValuedVehical: [Vehicle.isLowestValuedVehical],
            isVehicleTransferredToSpouse: [Vehicle.isVehicleTransferredToSpouse],
            appraised: [Vehicle.appraised],
            soldTransferUsers: [Vehicle.soldTransferUsers ?? []],
            soldTransferStatus: [Vehicle.soldTransferStatus],
            soldTransferAttachments: [Vehicle.soldTransferAttachments ?? []],
            vehicleAssetTransferring: [Vehicle.vehicleAssetTransferring],
            assetTransferringStatus: [Vehicle.assetTransferringStatus],
            salePending: [Vehicle.salePending],
            soldDistribution: [Vehicle.soldDistribution],
            isDrafted: [Vehicle.isDrafted],
            isAssetFiled: [Vehicle.isAssetFiled],
            filedDate: [Vehicle.filedDate],
            isDuplicateSerialNo: [false],
            isDuplicateTitleNo: [false],
        });
    }

    updateVehicalDetails() {
        this.decedentForm.controls['anyPaidVehical'].setValue(this.surveyModal.decedentAssets.anyPaidVehical)
        const vehicalDetailsArray = this.surveyModal.decedentAssets.vehicalDetails.map(Vehicle => this.$fb.group({
            type: [Vehicle.type, [Validators.required]],
            year: [Vehicle.year, [Validators.required]],
            make: [Vehicle.make, [Validators.required]],
            model: [Vehicle.model],
            mileage: Vehicle.mileage != "NaN" ? Vehicle.mileage : "0",
            condition: [Vehicle.condition],
            bodyType: [Vehicle.bodyType],
            length: [Vehicle.length],
            titleNo: [Vehicle.titleNo],
            serialNo: [Vehicle.serialNo],
            savedFrom: [Vehicle.savedFrom],
            color: [Vehicle.color],
            blueBook: [Vehicle.blueBook],
            vehicalAttachments: [Vehicle.vehicalAttachments],
            isLowestValuedVehical: [Vehicle.isLowestValuedVehical],
            isVehicleTransferredToSpouse: [Vehicle.isVehicleTransferredToSpouse],
            appraised: [Vehicle.appraised],
            soldTransferUsers: [Vehicle.soldTransferUsers ?? []],
            soldTransferStatus: [Vehicle.soldTransferStatus],
            soldTransferAttachments: [Vehicle.soldTransferAttachments ?? []],
            vehicleAssetTransferring: [Vehicle.vehicleAssetTransferring],
            assetTransferringStatus: [Vehicle.assetTransferringStatus],
            salePending: [Vehicle.salePending],
            soldDistribution: [Vehicle.soldDistribution],
            isDrafted: [Vehicle.isDrafted],
            isAssetFiled: [Vehicle.isAssetFiled],
            filedDate: [Vehicle.filedDate],
            isDuplicateSerialNo: [false],
            isDuplicateTitleNo: [false],
        }));
        this.decedentForm.setControl('vehicalDetails', this.$fb.array(vehicalDetailsArray));
    }

    get vehicalDetailsForm() {
        return this.decedentForm.get('vehicalDetails') as FormArray;
    }
    get incomeDetailsForm() {
        return this.decedentForm.get('nonRentalIncomes') as FormArray;
    }

    vehicalDetailsIndex(index: number) {
        const educationList = this.decedentForm.get('vehicalDetails') as FormArray;
        const formGroup = educationList.controls[index] as FormGroup;
        return formGroup;
    }


    // Add a new vehicalDetails item to the FormArray
    addVehicalDetails() {
        const vehicalDetailsArray = this.decedentForm.get('vehicalDetails') as FormArray;
        vehicalDetailsArray.push(this.createVehicalFormGroupNew(new ISurveryVehicalDetailsModel()));
        vehicalDetailsArray.controls.forEach((control) => {
            control.get("type")?.addValidators(Validators.required);
            control.get("year")?.addValidators(Validators.required);
            control.get("make")?.addValidators(Validators.required);
        });
    }

    // Remove a vehicalDetails item from the FormArray
    removeVehicalDetails(index: number) {
        const vehicalDetailsArray = this.decedentForm.get('vehicalDetails') as FormArray;
        vehicalDetailsArray.removeAt(index);
        vehicalDetailsArray.controls.forEach((control) => {
            control.get("type")?.clearAsyncValidators;
            control.get("year")?.clearAsyncValidators;
            control.get("make")?.clearAsyncValidators;
        });

    }


    //////////////////////////////////////////////////////////

    //////////// RealStateForm/////////////////
    get RealEstatesForm() {
        return this.decedentForm.get("realEstates") as FormArray;
    }


    private populateRealStatesDetails() {
        this.vehicalsInfoData.realEstates?.map(realestate => this.createRealStateFormGroup(realestate))
        //this.vehicalsInfoData.realEstates.map(Vehicle => this.createVehicalFormGroup(Vehicle));
        const formArray = this.decedentForm.get('vehicalDetails') as FormArray;
        this.decedentForm.setControl('vehicalDetails', formArray);
    }


    private createRealStateFormGroup(realestate: ISurveyRealEstateDetailsModel): FormGroup {
        return this.$fb.group({
            streetAddress1: [realestate.streetAddress1, Validators.required],
            country: [realestate.country, Validators.required],
            city: [realestate.city, Validators.required],
            state: [realestate.state, Validators.required],
            zipCode: [realestate.zipCode, Validators.required],
            addressType: [realestate.addressType, Validators.required],
            parcelNo: [realestate.parcelNo],
            instrumentNo: [realestate.instrumentNo],
            isRentalIncomeFromProperty: [realestate.isRentalIncomeFromProperty],
            frequency: [realestate.frequency],
            amount: [realestate.amount],
            savedFrom: [realestate.savedFrom],
            appraised: [realestate.appraised],
            discription: [realestate.discription],
            value: [this.currencyPipe.transform(realestate.value?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || ''],
            soldTransferUsers: [realestate.soldTransferUsers ?? []],
            soldTransferStatus: [realestate.soldTransferStatus],
            soldTransferAttachments: [realestate.soldTransferAttachments ?? []],
            county: [realestate.county],
            realEstateTransfer: [realestate.realEstateTransfer ?? []],
            transferees: [realestate.transferees],
            isDrafted: [realestate.isDrafted],
            isAssetFiled: [realestate.isAssetFiled],
            filedDate: [realestate.filedDate],
            realAssetAttachments: [realestate.realAssetAttachments],
        });
    }

    private createRealStateFormGroupNew(realestate: ISurveyRealEstateDetailsModel): FormGroup {
        return this.$fb.group({
            streetAddress1: [realestate.streetAddress1, [Validators.required]],
            country: ['US'],
            city: [realestate.city, [Validators.required]],
            state: ['OH'],
            zipCode: [realestate.zipCode, [Validators.required]],
            addressType: [realestate.addressType, [Validators.required]],
            savedFrom: ['OpeningSurvey'],
            appraised: [realestate.appraised],
            discription: [realestate.discription],
            value: [this.currencyPipe.transform(realestate.value?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || ''],
            soldTransferUsers: [realestate.soldTransferUsers == null ? [] : realestate.soldTransferUsers],
            soldTransferStatus: [realestate.soldTransferStatus],
            soldTransferAttachments: [realestate.soldTransferAttachments ?? []],
            parcelNo: [realestate.parcelNo],
            instrumentNo: [realestate.instrumentNo],
            isRentalIncomeFromProperty: [realestate.isRentalIncomeFromProperty],
            frequency: [realestate.frequency],
            amount: [realestate.amount],
            county: ['Franklin'],
            realEstateTransfer: [realestate.realEstateTransfer ?? []],
            transferees: [realestate.transferees],
            isDrafted: [realestate.isDrafted],
            isAssetFiled: [realestate.isAssetFiled],
            filedDate: [realestate.filedDate],
            realAssetAttachments: [realestate.realAssetAttachments],
        });
    }

    updateRealDetails() {
        this.surveyModal.decedentAssets.realEstates.forEach(x => {
            x.value = x.value?.replace(/,/g, "");
        });
        this.decedentForm.controls['anyRealEstate'].setValue(this.surveyModal.decedentAssets.anyRealEstate);
        this.decedentForm.controls['vehicalUserInterview'].setValue(this.surveyModal.decedentAssets.vehicalUserInterview);
        this.decedentForm.controls['distributionInKindUserInterview'].setValue(this.surveyModal.decedentAssets.distributionInKindUserInterview);
        this.decedentForm.controls['propertySaleLocations'].setValue(this.surveyModal.decedentAssets.propertySaleLocations);
        const realDetailsArray: any = this.surveyModal.decedentAssets.realEstates?.map(realState => this.$fb.group({
            streetAddress1: [realState.streetAddress1, [Validators.required]],
            country: [realState.country, [Validators.required]],
            city: [realState.city, [Validators.required]],
            zipCode: [realState.zipCode, [Validators.required]],
            state: [realState.state, [Validators.required]],
            addressType: [realState.addressType, [Validators.required]],
            savedFrom: [realState.savedFrom],
            appraised: [realState.appraised],
            discription: [realState.discription],
            value: [this.currencyPipe.transform(realState.value?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || ''],
            soldTransferUsers: [realState.soldTransferUsers ?? []],
            soldTransferStatus: [realState.soldTransferStatus],
            soldTransferAttachments: [realState.soldTransferAttachments ?? []],
            parcelNo: [realState.parcelNo],
            instrumentNo: [realState.instrumentNo],
            isRentalIncomeFromProperty: [realState.isRentalIncomeFromProperty],
            frequency: [realState.frequency],
            amount: [realState.amount],
            county: [realState.county],
            soldDistribution: [realState.soldDistribution],
            salePending: [realState.salePending],
            assetTransferringStatus: [realState.assetTransferringStatus],
            realEstateTransfer: [realState.realEstateTransfer ?? []],
            transferees: [realState.transferees],
            isDrafted: [realState.isDrafted],
            isAssetFiled: [realState.isAssetFiled],
            filedDate: [realState.filedDate],
            realAssetAttachments: [realState.realAssetAttachments],
        }));
        this.decedentForm.setControl('realEstates', this.$fb.array(realDetailsArray));
    }

    addrealStateDetails() {
        const realDetailsArray = this.decedentForm.get('realEstates') as FormArray;
        realDetailsArray.push(this.createRealStateFormGroupNew(new ISurveyRealEstateDetailsModel()));

        realDetailsArray.controls.forEach((control) => {
            control.get("streetAddress1")?.addValidators(Validators.required);
            control.get("city")?.addValidators(Validators.required);
            control.get("zipCode")?.addValidators(Validators.required);
            control.get("addressType")?.addValidators(Validators.required);
        });
    }

    // Remove a vehicalDetails item from the FormArray
    removeRealDetails(index: number) {
        const realDetailsArray = this.decedentForm.get('realEstates') as FormArray;
        realDetailsArray.removeAt(index);
        realDetailsArray.controls.forEach((control) => {
            control.get("streetAddress1")?.clearAsyncValidators;
            control.get("city")?.clearAsyncValidators;
            control.get("zipCode")?.clearAsyncValidators;
            control.get("addressType")?.clearAsyncValidators;
        });
    }

    ////// 3. Did Bank Details Form///////////////
    get BankDetailsForm() {
        return this.decedentForm.get('bankDetails') as FormArray
    }



    private populateBankStatesDetails() {
        this.vehicalsInfoData.bankDetails?.map(bankdetails => this.createBankFormGroup(bankdetails))
        //this.vehicalsInfoData.realEstates.map(Vehicle => this.createVehicalFormGroup(Vehicle));
        const formArray = this.decedentForm.get('bankDetails') as FormArray;
        this.decedentForm.setControl('bankDetails', formArray);
    }


    private createBankFormGroup(bankDetails: ISurveyBankDetailsModel): FormGroup {
        return this.$fb.group({
            bankName: [bankDetails.bankName, [Validators.required]],
            accountNo: [bankDetails.accountNo, [
                Validators.minLength(6),
                Validators.maxLength(18),
            ]],
            bankBalance: [bankDetails.bankBalance],
            isDrafted: [bankDetails.isDrafted], // Add this line
            savedFrom: [bankDetails.savedFrom],
            soldTransferUsers: [bankDetails.soldTransferUsers ?? []],
            soldTransferStatus: [bankDetails.soldTransferStatus],
            soldTransferAttachments: [bankDetails.soldTransferAttachments ?? []],
            bankAssetTransferring: [bankDetails.bankAssetTransferring],
            isAssetFiled: [bankDetails.isAssetFiled],
            filedDate: [bankDetails.filedDate],
        });
    }

    private createBankFormGroupNew(bankDetails: ISurveyBankDetailsModel): FormGroup {
        return this.$fb.group({
            bankName: [bankDetails.bankName, [Validators.required]],
            accountNo: [bankDetails.accountNo, [
                Validators.minLength(6),
                Validators.maxLength(18),
            ]],
            bankBalance: [bankDetails.bankBalance],
            isDrafted: [bankDetails.isDrafted], // Add this line
            savedFrom: ['OpeningSurvey'],
            soldTransferUsers: [bankDetails.soldTransferUsers ?? []],
            soldTransferStatus: [bankDetails.soldTransferStatus],
            soldTransferAttachments: [bankDetails.soldTransferAttachments ?? []],
            isAssetFiled: [bankDetails.isAssetFiled],
            filedDate: [bankDetails.filedDate],
        });
    }


    addbankDetails() {
        const bankDetailsArray = this.decedentForm.get('bankDetails') as FormArray;
        bankDetailsArray.push(this.createBankFormGroupNew(new ISurveyBankDetailsModel()));

        bankDetailsArray.controls.forEach((control) => {
            control.get("bankName")?.addValidators(Validators.required);
        });
    }
    onInputChange(event: any) {
        // Get the input value
        let inputValue: string = event.target.value;

        // Use a regular expression to allow only numeric values
        inputValue = inputValue.replace(/[^0-9]/g, '');

        // Update the input field with the filtered value
        event.target.value = inputValue;
    }




    formattedValue: any;

    getFormattedValue(index: number, formfield: string, formArrayName: string): string {
        const bankDetailsArray: any = this.decedentForm.get(`${formArrayName}`) as FormArray;
        const unformattedValue: string = bankDetailsArray.controls[index].get(`${formfield}`).value;

        // Clean the value by removing non-numeric characters
        const cleanedValue = unformattedValue.replace(/[^\d.-]/g, '');

        // Check if the cleaned value is not empty and is a valid number
        if (cleanedValue !== '' && !isNaN(+cleanedValue)) {
            // Use group option to include a comma separator for thousands
            const formattedValue = this.currencyPipe.transform(+cleanedValue, 'USD', 'symbol', '1.2-2', 'en-US') || '';
            const decimalValue = Number.parseFloat(cleanedValue).toFixed(2);
            //const value = Number.parseFloat(formattedValue).toFixed(2);
            //bankDetailsArray.controls[index].get(`${formfield}`).setValue(value);
            // Remove the dollar sign
            bankDetailsArray.controls[index].get(`${formfield}`).setValue(decimalValue);
            return formattedValue.replace(/\$/g, '');
        }

        // Handle the case where the cleaned value is empty or not a valid number
        return '';

    }





    // Remove a vehicalDetails item from the FormArray
    removebankDetails(index: number) {
        const bankDetailsArray = this.decedentForm.get('bankDetails') as FormArray;
        bankDetailsArray.removeAt(index);

        bankDetailsArray.controls.forEach((control) => {
            control.get("bankName")?.clearAsyncValidators;
            control.get("bankBalance")?.clearAsyncValidators;
        });
    }


    updateBankDetails() {
        this.decedentForm.controls['anyJointBankAccount'].setValue(this.surveyModal.decedentAssets.anyJointBankAccount);
        const bankDetailsArray: any = this.surveyModal.decedentAssets.bankDetails?.map(bankDetails => this.$fb.group({
            bankName: [bankDetails.bankName, [Validators.required]],
            accountNo: [bankDetails.accountNo, [
                Validators.minLength(6),
                Validators.maxLength(18),
            ]],
            bankBalance: [this.currencyPipe.transform(bankDetails.bankBalance?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || ''],
            savedFrom: [bankDetails.savedFrom],
            isDrafted: [bankDetails.isDrafted],
            soldTransferUsers: [bankDetails.soldTransferUsers ?? []],
            soldTransferStatus: [bankDetails.soldTransferStatus],
            soldTransferAttachments: [bankDetails.soldTransferAttachments ?? []],
            soldDistribution: [bankDetails.soldDistribution],
            salePending: [bankDetails.salePending],
            assetTransferringStatus: [bankDetails.assetTransferringStatus],
            bankAssetTransferring: [bankDetails.bankAssetTransferring],
            isAssetFiled: [bankDetails.isAssetFiled],
            filedDate: [bankDetails.filedDate],
        }));


        this.decedentForm.setControl('bankDetails', this.$fb.array(bankDetailsArray));

    }


    //////End BankDetails Form////////////////////



    ///////////Add anyUncashedChecks///////////////////
    get UncashedChecksDetailsForm() {
        return this.decedentForm.get('uncashedCheckDetails') as FormArray
    }


    private populateUnCheckedDetails() {
        this.vehicalsInfoData.uncashedCheckDetails?.map(uncashedChecked => this.createUnchekedFormGroup(uncashedChecked))
        const formArray = this.decedentForm.get('uncashedCheckDetails') as FormArray;
        this.decedentForm.setControl('uncashedCheckDetails', formArray);
    }


    private createUnchekedFormGroup(unchecked: ISurveyUnCashedDetailsModel): FormGroup {
        return this.$fb.group({
            payerName: [unchecked?.payerName, [Validators.required]],
            amount: [unchecked?.amount, [Validators.required]],
            isDrafted: [unchecked.isDrafted],
            savedFrom: [unchecked.savedFrom],
            soldTransferUsers: [unchecked.soldTransferUsers ?? []],
            soldTransferStatus: [unchecked.soldTransferStatus],
            soldTransferAttachments: [unchecked.soldTransferAttachments ?? []],
            isAssetFiled: [unchecked.isAssetFiled],
            filedDate: [unchecked.filedDate],
        });
    }

    private createUnchekedFormGroupNew(unchecked: ISurveyUnCashedDetailsModel): FormGroup {
        return this.$fb.group({
            payerName: [unchecked?.payerName, [Validators.required]],
            amount: [unchecked?.amount, [Validators.required]],
            isDrafted: [unchecked.isDrafted],
            savedFrom: ['OpeningSurvey'],
            soldTransferUsers: [unchecked.soldTransferUsers ?? []],
            soldTransferStatus: [unchecked.soldTransferStatus],
            soldTransferAttachments: [unchecked.soldTransferAttachments ?? []],
            isAssetFiled: [unchecked.isAssetFiled],
            filedDate: [unchecked.filedDate],
        });
    }

    addUncashedChecksDetailsData() {
        const bankDetailsArray = this.decedentForm.get('uncashedCheckDetails') as FormArray;
        bankDetailsArray.push(this.createUnchekedFormGroupNew(new ISurveyUnCashedDetailsModel()));
        bankDetailsArray.controls.forEach((control) => {
            control.get("payerName")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
        });
    }

    removeUncashedChecksDetails(index: number) {
        const UncahedDetailsArray = this.decedentForm.get('uncashedCheckDetails') as FormArray;
        UncahedDetailsArray.removeAt(index);

        UncahedDetailsArray.controls.forEach((control) => {
            control.get("payerName")?.clearAsyncValidators();
            control.get("amount")?.clearAsyncValidators();
        });
    }

    updateUnCashedDetails() {
        this.decedentForm.controls['anyUncashedChecks'].setValue(this.surveyModal.decedentAssets.anyUncashedChecks);

        const uncheckedDetailsArray: any = this.surveyModal.decedentAssets.uncashedCheckDetails?.map(unchecked => this.$fb.group({
            payerName: [unchecked?.payerName, [Validators.required]],
            amount: [this.currencyPipe.transform(unchecked?.amount?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            savedFrom: [unchecked?.savedFrom],
            isDrafted: [unchecked.isDrafted],
            soldTransferUsers: [unchecked.soldTransferUsers ?? []],
            soldTransferStatus: [unchecked.soldTransferStatus],
            soldTransferAttachments: [unchecked.soldTransferAttachments ?? []],
            soldDistribution: [unchecked.soldDistribution],
            salePending: [unchecked.salePending],
            assetTransferringStatus: [unchecked.assetTransferringStatus],
            isAssetFiled: [unchecked.isAssetFiled],
            filedDate: [unchecked.filedDate],
        }));
        this.decedentForm.setControl('uncashedCheckDetails', this.$fb.array(uncheckedDetailsArray));
    }

    //////////ENd UncashedChecks///////////////////

    /////////////////Add BUsiness Details////////////////
    get ownBusinessDetailsForm() {
        return this.decedentForm.get('ownBusinessDetails') as FormArray;
    }



    private populateBusinessDetails() {
        this.vehicalsInfoData.ownBusinessDetails?.map(business => this.createBusinessFormGroup(business))
        const formArray = this.decedentForm.get('ownBusinessDetails') as FormArray;
        this.decedentForm.setControl('ownBusinessDetails', formArray);
    }


    private createBusinessFormGroup(business: ISurveyBusinessDetailsModel): FormGroup {
        return this.$fb.group({
            businessType: [business.businessType, Validators.required],
            businessName: [business.businessName, Validators.required],
            coOwners: [business.coOwners],
            isDrafted: [business.isDrafted],
            savedFrom: [business.savedFrom],
            value: [business.value],
            soldTransferUsers: [business.soldTransferUsers ?? []],
            soldTransferStatus: [business.soldTransferStatus],
            soldTransferAttachments: [business.soldTransferAttachments ?? []],
            ownBusinessAssetTransferring: [business.ownBusinessAssetTransferring],
            isAssetFiled: [business.isAssetFiled],
            filedDate: [business.filedDate],
        });
    }

    private createBusinessFormGroupNew(business: ISurveyBusinessDetailsModel): FormGroup {
        return this.$fb.group({
            businessType: [business.businessType, Validators.required],
            businessName: [business.businessName, Validators.required],
            coOwners: [business.coOwners],
            isDrafted: [business.isDrafted],
            savedFrom: ['OpeningSurvey'],
            value: [business.value],
            soldTransferUsers: [business.soldTransferUsers ?? []],
            soldTransferStatus: [business.soldTransferStatus],
            soldTransferAttachments: [business.soldTransferAttachments ?? []],
            isAssetFiled: [business.isAssetFiled],
            filedDate: [business.filedDate],
        });
    }

    addownBusinessDetailsData() {
        const businessDetailsArray = this.decedentForm.get('ownBusinessDetails') as FormArray;
        businessDetailsArray.push(this.createBusinessFormGroupNew(new ISurveyBusinessDetailsModel()));
        const value = new ISurveyBusinessDetailsModel();
        value.savedFrom = "OpeningSurvey";
        this.surveyModal.decedentAssets.ownBusinessDetails?.push(value);
    }
    removeownBusinessDetails(index: number) {
        const businessDetailsArray = this.decedentForm.get('ownBusinessDetails') as FormArray;
        this.surveyModal.decedentAssets.ownBusinessDetails.splice(index, 1);
        businessDetailsArray.removeAt(index);

    }

    updatebusinessDetails() {
        this.decedentForm.controls['anyOwnBusiness'].setValue(this.surveyModal.decedentAssets.anyOwnBusiness);
        const businessDetailsArray: any = this.surveyModal.decedentAssets.ownBusinessDetails?.map(business => this.$fb.group({
            businessType: [business.businessType, Validators.required],
            businessName: [business.businessName, Validators.required],
            coOwners: [business.coOwners],
            isDrafted: [business.isDrafted],
            savedFrom: [business.savedFrom],
            value: [business.value],
            soldTransferUsers: [business.soldTransferUsers ?? []],
            soldTransferStatus: [business.soldTransferStatus],
            soldTransferAttachments: [business.soldTransferAttachments ?? []],
            soldDistribution: [business.soldDistribution],
            salePending: [business.salePending],
            assetTransferringStatus: [business.assetTransferringStatus],
            ownBusinessAssetTransferring: [business.ownBusinessAssetTransferring],
            isAssetFiled: [business.isAssetFiled],
            filedDate: [business.filedDate],
        }));
        this.decedentForm.setControl('ownBusinessDetails', this.$fb.array(businessDetailsArray));
    }


    ////////////////End BUsiness Details ////////////////


    /////////////////////InvestmentDetails/////////////////
    // investmentDetails
    get investmentDetailsForm() {
        return this.decedentForm.get('investmentDetails') as FormArray
    }


    private populateInvestmentDetails() {
        this.vehicalsInfoData.investmentDetails?.map(invest => this.createInvestFormGroup(invest))
        const formArray = this.decedentForm.get('investmentDetails') as FormArray;
        this.decedentForm.setControl('investmentDetails', formArray);
    }


    private createInvestFormGroup(investment: ISurveyInvestmentDetailsModel): FormGroup {
        return this.$fb.group({
            investmentName: [investment.investmentName, [Validators.required]],
            accountNumber: [investment.accountNumber, [
                Validators.minLength(6),
                Validators.maxLength(18),
            ],],
            currentValue: [investment.currentValue, [Validators.required]],
            savedFrom: [investment.savedFrom],
            numberOfStocks: [investment.numberOfStocks],
            valueAtTheOfDeath: [investment.valueAtTheOfDeath],
            perUnitValue: [investment.perUnitValue],
            isDrafted: [investment.isDrafted],
            soldTransferUsers: [investment.soldTransferUsers ?? []],
            soldTransferStatus: [investment.soldTransferStatus],
            soldTransferAttachments: [investment.soldTransferAttachments ?? []],
            investmentAssetTransferring: [investment.investmentAssetTransferring],
            isAssetFiled: [investment.isAssetFiled],
            filedDate: [investment.filedDate],
        });
    }

    private createInvestFormGroupNew(investment: ISurveyInvestmentDetailsModel): FormGroup {
        return this.$fb.group({
            investmentName: [investment.investmentName, [Validators.required]],
            accountNumber: [investment.accountNumber, [
                Validators.minLength(6),
                Validators.maxLength(18),
            ]],
            currentValue: [investment.currentValue, [Validators.required]],
            savedFrom: ['OpeningSurvey'],
            numberOfStocks: [investment.numberOfStocks],
            valueAtTheOfDeath: [investment.valueAtTheOfDeath],
            perUnitValue: [investment.perUnitValue],
            soldTransferUsers: [investment.soldTransferUsers ?? []],
            soldTransferStatus: [investment.soldTransferStatus],
            soldTransferAttachments: [investment.soldTransferAttachments ?? []],
            isDrafted: [investment.isDrafted],
            isAssetFiled: [investment.isAssetFiled],
            filedDate: [investment.filedDate],
        });
    }

    addinvestDetailsData() {
        const businessDetailsArray: any = this.decedentForm.get('investmentDetails') as FormArray;
        businessDetailsArray.push(this.createInvestFormGroupNew(new ISurveyInvestmentDetailsModel()));

        businessDetailsArray.controls.forEach((control: any) => {
            control.get("investmentName")?.addValidators(Validators.required);
            control.get("currentValue")?.addValidators(Validators.required);
        });
    }

    removeInvestmentDetails(index: number) {
        const investDetailsArray = this.decedentForm.get('investmentDetails') as FormArray;
        investDetailsArray.removeAt(index);

        investDetailsArray.controls.forEach((control) => {
            control.get("investmentName")?.clearValidators();
            control.get("currentValue")?.clearValidators();
        });
    }

    updateInvestDetails() {
        this.decedentForm.controls['anyInvestments'].setValue(this.surveyModal.decedentAssets.anyInvestments);
        const investDetailsArray: any = this.surveyModal.decedentAssets.investmentDetails?.map(investment => this.$fb.group({
            investmentName: [investment.investmentName, [Validators.required]],
            accountNumber: [investment.accountNumber, [
                Validators.minLength(6),
                Validators.maxLength(18),
            ]],
            currentValue: [this.currencyPipe.transform(investment.currentValue?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            savedFrom: [investment.savedFrom],
            numberOfStocks: [investment.numberOfStocks],
            valueAtTheOfDeath: [investment.valueAtTheOfDeath],
            perUnitValue: [investment.perUnitValue],
            isDrafted: [investment.isDrafted],
            soldTransferUsers: [investment.soldTransferUsers ?? []],
            soldTransferStatus: [investment.soldTransferStatus],
            soldTransferAttachments: [investment.soldTransferAttachments ?? []],
            soldDistribution: [investment.soldDistribution],
            salePending: [investment.salePending],
            assetTransferringStatus: [investment.assetTransferringStatus],
            investmentAssetTransferring: [investment.investmentAssetTransferring],
            isAssetFiled: [investment.isAssetFiled],
            filedDate: [investment.filedDate],
        }));
        this.decedentForm.setControl('investmentDetails', this.$fb.array(investDetailsArray));
    }



    //////////////////// End InvestmentDetails/////////////


    // lifeInsurancePolicies


    get ownlifeInsurancePoliciesDetailsForm() {
        return this.decedentForm.get('lifeInsurancePolicies') as FormArray
    }

    private populateLifeInsuranceDetails() {
        this.vehicalsInfoData.lifeInsurancePolicies?.map(insurance => this.createInsuranceFormGroup(insurance))
        const formArray = this.decedentForm.get('lifeInsurancePolicies') as FormArray;
        this.decedentForm.setControl('lifeInsurancePolicies', formArray);
    }


    private createInsuranceFormGroup(insurance: ISurveyInsuranceDetailsModel): FormGroup {
        return this.$fb.group({
            policyName: [insurance.policyName, [Validators.required]],
            benefitValue: [insurance.benefitValue, [Validators.required]],
            beneficiaryName: [insurance.beneficiaryName, [Validators.required]],
            isDrafted: [insurance.isDrafted],
            savedFrom: [insurance.savedFrom],
            soldTransferUsers: [insurance.soldTransferUsers ?? []],
            soldTransferStatus: [insurance.soldTransferStatus],
            soldTransferAttachments: [insurance.soldTransferAttachments ?? []],
            lifeInsurancePolicyAssetTransferring: [insurance.lifeInsurancePolicyAssetTransferring],
            isAssetFiled: [insurance.isAssetFiled],
            filedDate: [insurance.filedDate],
        });
    }

    private createInsuranceFormGroupNew(insurance: ISurveyInsuranceDetailsModel): FormGroup {
        return this.$fb.group({
            policyName: [insurance.policyName, [Validators.required]],
            benefitValue: [insurance.benefitValue, [Validators.required]],
            beneficiaryName: [insurance.beneficiaryName, [Validators.required]],
            isDrafted: [insurance.isDrafted],
            savedFrom: ['OpeningSurvey'],
            soldTransferUsers: [insurance.soldTransferUsers ?? []],
            soldTransferStatus: [insurance.soldTransferStatus],
            soldTransferAttachments: [insurance.soldTransferAttachments ?? []],
            isAssetFiled: [insurance.isAssetFiled],
            filedDate: [insurance.filedDate],
        });
    }

    addlifeInsurancePoliciesDetailsData() {
        this.ownlifeInsurancePoliciesDetailsForm.push(this.createInsuranceFormGroupNew(new ISurveyInsuranceDetailsModel()));

        this.ownlifeInsurancePoliciesDetailsForm.controls.forEach((control) => {
            control.get("policyName")?.addValidators(Validators.required);
            control.get("benefitValue")?.addValidators(Validators.required);
            control.get("beneficiaryName")?.addValidators(Validators.required);
        });
    }

    removelifeInsurancePoliciesDetails(index: number) {
        this.ownlifeInsurancePoliciesDetailsForm.removeAt(index);

        this.ownlifeInsurancePoliciesDetailsForm.controls.forEach((control) => {
            control.get("policyName")?.clearAsyncValidators;
            control.get("benefitValue")?.clearAsyncValidators;
            control.get("beneficiaryName")?.clearAsyncValidators;
        });
    }

    updateInsuranceDetails() {
        this.decedentForm.controls['anyLifeInsurancePolicies'].setValue(this.surveyModal.decedentAssets.anyLifeInsurancePolicies);
        const investDetailsArray: any = this.surveyModal.decedentAssets.lifeInsurancePolicies?.map(insurance => this.$fb.group({
            policyName: [insurance.policyName, [Validators.required]],
            benefitValue: [this.currencyPipe.transform(insurance.benefitValue?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            beneficiaryName: [insurance.beneficiaryName, [Validators.required]],
            savedFrom: [insurance.savedFrom],
            isDrafted: [insurance.isDrafted],
            soldTransferUsers: [insurance.soldTransferUsers ?? []],
            soldTransferStatus: [insurance.soldTransferStatus],
            soldTransferAttachments: [insurance.soldTransferAttachments ?? []],
            soldDistribution: [insurance.soldDistribution],
            salePending: [insurance.salePending],
            assetTransferringStatus: [insurance.assetTransferringStatus],
            lifeInsurancePolicyAssetTransferring: [insurance.lifeInsurancePolicyAssetTransferring],
            isAssetFiled: [insurance.isAssetFiled],
            filedDate: [insurance.filedDate],
        }));
        this.decedentForm.setControl('lifeInsurancePolicies', this.$fb.array(investDetailsArray));
    }

    //////////////////////////////////////////////////
    get ownPersonalDetailsForm() {
        return this.decedentForm.get('valuablePersonalProperties') as FormArray
    }

    private populatePersonalDetails() {
        this.vehicalsInfoData.valuablePersonalProperties?.map(personal => this.createPersonalFormGroup(personal))
        const formArray = this.decedentForm.get('valuablePersonalProperties') as FormArray;
        this.decedentForm.setControl('valuablePersonalProperties', formArray);
    }


    private createPersonalFormGroup(personal: ISurveyValuableDetailsModel): FormGroup {
        return this.$fb.group({
            propertyName: [personal.propertyName],
            propertyValue: [personal.propertyValue],
            isDrafted: [personal.isDrafted],
            savedFrom: [personal.savedFrom],
            appraised: [personal.appraised],
            soldTransferUsers: [personal.soldTransferUsers ?? []],
            soldTransferStatus: [personal.soldTransferStatus],
            soldTransferAttachments: [personal.soldTransferAttachments ?? []],
            valuablePersonalTransferring: [personal.valuablePersonalTransferring],
            isAssetFiled: [personal.isAssetFiled],
            filedDate: [personal.filedDate],
        });
    }

    private createPersonalFormGroupNew(personal: ISurveyValuableDetailsModel): FormGroup {
        return this.$fb.group({
            propertyName: [personal.propertyName, [Validators.required]],
            propertyValue: [personal.propertyValue],
            isDrafted: [personal.isDrafted],
            savedFrom: ['OpeningSurvey'],
            appraised: [personal.appraised],
            soldTransferUsers: [personal.soldTransferUsers ?? []],
            soldTransferStatus: [personal.soldTransferStatus],
            soldTransferAttachments: [personal.soldTransferAttachments ?? []],
            isAssetFiled: [personal.isAssetFiled],
            filedDate: [personal.filedDate],
        });
    }

    addownPersonalDetailsData() {
        this.ownPersonalDetailsForm.push(this.createPersonalFormGroupNew(new ISurveyValuableDetailsModel()));

        this.ownPersonalDetailsForm.controls.forEach((control) => {
            control.get("propertyName")?.addValidators(Validators.required);
        });
    }

    removePersonalDetails(index: number) {
        this.ownPersonalDetailsForm.removeAt(index);
        this.ownPersonalDetailsForm.controls.forEach((control) => {
            control.get("propertyName")?.clearValidators;
        });
    }

    updatePersonalDetails() {
        this.decedentForm.controls['anyValuableProperty'].setValue(this.surveyModal.decedentAssets.anyValuableProperty);
        const valueDetailsArray: any = this.surveyModal.decedentAssets.valuablePersonalProperties?.map(personal => this.$fb.group({
            propertyName: [personal.propertyName, [Validators.required]],
            propertyValue: [this.currencyPipe.transform(personal.propertyValue?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || ''],
            savedFrom: [personal.savedFrom],
            appraised: [personal.appraised],
            isDrafted: [personal.isDrafted],
            soldTransferUsers: [personal.soldTransferUsers ?? []],
            soldTransferStatus: [personal.soldTransferStatus],
            soldTransferAttachments: [personal.soldTransferAttachments ?? []],
            soldDistribution: [personal.soldDistribution],
            salePending: [personal.salePending],
            assetTransferringStatus: [personal.assetTransferringStatus],
            valuablePersonalTransferring: [personal.valuablePersonalTransferring],
            isAssetFiled: [personal.isAssetFiled],
            filedDate: [personal.filedDate],
        }));
        this.decedentForm.setControl('valuablePersonalProperties', this.$fb.array(valueDetailsArray));
    }

    /////////////////////Form Details///////////////////////
    get expectedMoneyDetailsForm() {
        return this.decedentForm.get('expectedMoneyDetails') as FormArray
    }


    private populateExpectedDetails() {
        this.vehicalsInfoData.expectedMoneyDetails?.map(expected => this.createExpectedFormGroup(expected))
        const formArray = this.decedentForm.get('expectedMoneyDetails') as FormArray;
        this.decedentForm.setControl('expectedMoneyDetails', formArray);
    }


    private createExpectedFormGroup(expected: ISurveyExpectedDetailsModel): FormGroup {
        return this.$fb.group({
            caseName: [expected?.caseName, [Validators.required]],
            expectedAmount: [expected.expectedAmount, [Validators.required]],
            expectedDate: [expected.expectedDate, [Validators.required]],
            isDrafted: [expected.isDrafted],
            savedFrom: [expected.savedFrom],
            soldTransferUsers: [expected.soldTransferUsers ?? []],
            soldTransferStatus: [expected.soldTransferStatus],
            soldTransferAttachments: [expected.soldTransferAttachments ?? []],
            isAssetFiled: [expected.isAssetFiled],
            filedDate: [expected.filedDate],
        });
    }

    private createExpectedFormGroupNew(expected: ISurveyExpectedDetailsModel): FormGroup {
        return this.$fb.group({
            caseName: [expected?.caseName, [Validators.required]],
            expectedAmount: [expected.expectedAmount, [Validators.required]],
            expectedDate: [expected.expectedDate, [Validators.required]],
            isDrafted: [expected.isDrafted],
            savedFrom: ['OpeningSurvey'],
            soldTransferUsers: [expected.soldTransferUsers ?? []],
            soldTransferStatus: [expected.soldTransferStatus],
            soldTransferAttachments: [expected.soldTransferAttachments ?? []],
            isAssetFiled: [expected.isAssetFiled],
            filedDate: [expected.filedDate],
        });
    }

    updateExpectedDetails() {
        this.decedentForm.controls['anyExpectedMoney'].setValue(this.surveyModal.decedentAssets.anyExpectedMoney);
        const expectedArray: any = this.surveyModal.decedentAssets.expectedMoneyDetails?.map(expected => this.$fb.group({
            caseName: [expected?.caseName, [Validators.required]],
            expectedAmount: [this.currencyPipe.transform(expected.expectedAmount?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            expectedDate: [expected.expectedDate, [Validators.required]],
            isDrafted: [expected.isDrafted],
            savedFrom: [expected.savedFrom],
            soldTransferUsers: [expected.soldTransferUsers ?? []],
            soldTransferStatus: [expected.soldTransferStatus],
            soldTransferAttachments: [expected.soldTransferAttachments ?? []],
            soldDistribution: [expected.soldDistribution],
            salePending: [expected.salePending],
            assetTransferringStatus: [expected.assetTransferringStatus],
            isAssetFiled: [expected.isAssetFiled],
            filedDate: [expected.filedDate],
        }));
        this.decedentForm.setControl('expectedMoneyDetails', this.$fb.array(expectedArray));
    }

    addMoneyDetailsData() {
        this.expectedMoneyDetailsForm.push(this.createExpectedFormGroupNew(new ISurveyExpectedDetailsModel()));

        this.expectedMoneyDetailsForm.controls.forEach((control) => {
            control.get("expectedDate")?.addValidators(Validators.required);
            control.get("expectedAmount")?.addValidators(Validators.required);
            control.get("caseName")?.addValidators(Validators.required);
        });
    }

    removeMoneyDetails(index: number) {
        this.expectedMoneyDetailsForm.removeAt(index);
    }

    remove(formDetails: any, key: any) {
        this.decedentForm.get(`${key}`)?.valueChanges.subscribe((value) => {
            const vehicalDetailsArray = this.decedentForm.get(`${formDetails}`) as FormArray;
            if (!value) {
                // If 'No' is selected, clear the vehicalDetails FormArray
                while (vehicalDetailsArray.length > 0) {
                    vehicalDetailsArray.removeAt(0);
                    vehicalDetailsArray.clearValidators;
                }
            }
        });
    }



    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'opening-decedent-assets',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }

    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }

    goToNextStep(fromSaveBtn: boolean): void {
        this.saveOpeningSurveyByFetch(fromSaveBtn);
    }

    goToNextStep2(): void {
        this.emitStepChange.emit(this.activeStep + 1);
    }



    async saveOpeningSurveyByFetchFromVehicle() {

        this.isSubmitted = true;
        if (this.decedentForm.valid) {
            this.isSubmitted = false;
            this.isFormValid = true;
            this.removeField();
            this.surveyModal.decedentAssets = this.decedentForm.value;
            const model = this.surveyModal;

            this.SetQuestionResponses();



            if (!this.isFormValid) {
                this.isFormValid = true;
                return;
            }
            this.loader.setLoading(true);

            if (await this.isFullyAttempted()) {
                localStorage.setItem("isStepCompleted", "2");
                this.emitStepComplete.emit(3);
            }
            else {
                localStorage.setItem("isStepCompleted", "0");
                this.emitStepComplete.emit(3);
            }
            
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
                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
            }

        }
        else {
            this.decedentForm.updateValueAndValidity();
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


    async saveOpeningSurveyByFetchWithDelete() {

        this.isSubmitted = true;
        if (this.decedentForm.valid) {
            const values = this.decedentForm;
            this.isSubmitted = false;
            this.isFormValid = true;
            this.surveyModal.decedentAssets = this.decedentForm.value;
           

            this.loader.setLoading(true);

            if (await this.isFullyAttempted()) {
                localStorage.setItem("isStepCompleted", "2");
                this.emitStepComplete.emit(3);
            }
            else {
                localStorage.setItem("isStepCompleted", "0");
                this.emitStepComplete.emit(3);
            }

            this.removeField();
            const model = this.surveyModal;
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
                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
            }
        }
        else {
            this.decedentForm.updateValueAndValidity();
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


    async saveInventorySurveyByFetch() {
        if (this.inventorySurveyModal == null) {
            this.inventorySurveyModal = new IInventorySurveyModel();
        }
        this.valuesForTangibleInTangibleRealValues();
        this.valuesForInTangibleInTangibleRealValues();
        this.valuesForRealPropertyValues();
        this.inventorySurveyModal.inventoryClientDetails.doesTangiblePersonalPropertyInAmountOfAuto = true;
        this.inventorySurveyModal.inventoryClientDetails.doesTangiblePersonalPropertyInAmountOfManual = false;

        this.inventorySurveyModal.inventoryClientDetails.doesInTangiblePersonalPropertyInAmountOfAuto = true;
        this.inventorySurveyModal.inventoryClientDetails.doesInTangiblePersonalPropertyInAmountOfManual = false;

        this.inventorySurveyModal.inventoryClientDetails.doesRealEstatePropertyInAmountOfAuto = true;
        this.inventorySurveyModal.inventoryClientDetails.doesRealEstatePropertyInAmountOfManual = false;

        const inventorySurvey = this.inventorySurveyModal;
        if (inventorySurvey.inventoryClientDetails != null && inventorySurvey.inventoryClientDetails.courtOrderCheck == null) {
            inventorySurvey.inventoryClientDetails.courtOrderCheck = false;
        }
        if (inventorySurvey.decedentDept == null) {
            inventorySurvey.decedentDept = new IInventorySurveyDecedentDeptModel();
        }
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId
            },
            body: JSON.stringify({
                query: SAVE_INVENTORY_SURVERY,
                variables: {
                    parameter: inventorySurvey,
                },
            })

        })
        const rsponseBody = await response.json();
        this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
        if (this.isDataSaved) {
            setTimeout(() => {
                this.loader.setLoading(false)
            }, 2000)
            this.emitStepChange.emit(this.activeStep + 1);
        }
    }
    async saveOpeningSurveyByFetch(fromSaveBtn?: boolean) {

        this.isSubmitted = true;
        if (this.decedentForm.valid) {
            this.surveyModal.decedentAssets = this.decedentForm.value;
            this.isSubmitted = false;
            this.isFormValid = true;

            let model = this.surveyModal;

            this.SetQuestionResponses();

            let isValueDuplicated = this.checkForUniqueSerialNo();


            if (isValueDuplicated) {
                isValueDuplicated = this.checkForUniqueTitleNo();
            }
            if (!isValueDuplicated) {
                this.toast = {
                    message: 'Mfrs. Serial No/Cert of Title Cannot be same for Vehicles!',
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
            if (!this.isFormValid) {
                this.isFormValid = true;
                return;
            }
            this.loader.setLoading(true);

            if (await this.isFullyAttempted()) {
                localStorage.setItem("isStepCompleted", "2");
                this.emitStepComplete.emit(3);
            }
            else {
                localStorage.setItem("isStepCompleted", "0");
                this.emitStepComplete.emit(3);
            }

            this.removeField();

            this.surveyModal.decedentAssets = this.decedentForm.value
            
            // Format expectedDate for storage before API call
            if (this.surveyModal.decedentAssets.expectedMoneyDetails && Array.isArray(this.surveyModal.decedentAssets.expectedMoneyDetails)) {
                this.surveyModal.decedentAssets.expectedMoneyDetails.forEach((expected: any) => {
                    if (expected.expectedDate) {
                        expected.expectedDate = this._dateUtils.formatDateForStorage(expected.expectedDate);
                    }
                });
            }
            
            if (this.surveyModal && this.surveyModal.decedentAssets && Array.isArray(this.surveyModal.decedentAssets.vehicalDetails)) {
                this.surveyModal.decedentAssets.vehicalDetails.forEach((vehicle: ISurveryVehicalDetailsModel) => {
                    if (vehicle.isDrafted) {
                        vehicle.isVehicleTransferredToSpouse = false;
                    }
                });
            }
            model = this.surveyModal;


            this.checkForCheckBoxValue();
            this.saveInventorySurveyByFetch();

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
                if(fromSaveBtn) {
                    const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                        selectedRoute: 'opening-decedent-assets',
                        isNavigateToNext: true
                    } });
                    window.dispatchEvent(customEvent);
                }
                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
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
                this.emitStepChange.emit(this.activeStep + 1);
            }

        }
        else {
            this.decedentForm.updateValueAndValidity();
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


    async SetQuestionResponses() {
        let responses = 0;
        if (!this.surveyModal.decedentAssets.anyExpectedMoney) {
            responses += 1;
            this.surveyModal.decedentAssets.expectedMoneyDetails = [];
        }
        else {
            responses += 1;
            if (this.surveyModal.decedentAssets.expectedMoneyDetails.length == 0) {
                this.isFormValid = false;
            } else {
                const unformattedValue = this.surveyModal.decedentAssets.expectedMoneyDetails;
                unformattedValue.map((item) => {
                    const cleanedvalue = item.expectedAmount?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.expectedAmount = cleanedvalue
                    }
                    return item
                })
            }
        }

        if (!this.surveyModal.decedentAssets.isNonRentalIncome) {
            this.surveyModal.decedentAssets.nonRentalIncomes = [];
        }
        else {
            const unformattedValue = this.surveyModal.decedentAssets.nonRentalIncomes;
            unformattedValue.map((item) => {
                const frequency = item.frequency;
                if (frequency == Frequency.Monthly)
                    item.frequency = Frequency.Monthly;
                const cleanedvalue = item.amount?.replace(/[^\d.-]/g, '');
                if (cleanedvalue) {
                    item.amount = cleanedvalue
                }
                return item
            })
        }

        if (!this.surveyModal.decedentAssets.anyInvestments) {
            responses += 1;
            this.surveyModal.decedentAssets.investmentDetails = [];
        }
        else {
            responses += 1;
            if (this.surveyModal.decedentAssets.investmentDetails.length == 0) {
                this.isFormValid = false;
            } else {
                const unformattedValue = this.surveyModal.decedentAssets.investmentDetails;
                unformattedValue.map((item) => {
                    let cleanedvalue = item.currentValue?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.currentValue = cleanedvalue
                    }

                    cleanedvalue = item.valueAtTheOfDeath?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.valueAtTheOfDeath = cleanedvalue
                    }

                    cleanedvalue = item.perUnitValue?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.perUnitValue = cleanedvalue
                    }
                    return item
                })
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
            } else {
                const unformattedValue = this.surveyModal.decedentAssets.bankDetails;
                unformattedValue.map((item) => {
                    const cleanedvalue = item.bankBalance?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.bankBalance = cleanedvalue
                    }
                    return item

                })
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
            } else {
                const unformattedValue = this.surveyModal.decedentAssets.lifeInsurancePolicies;
                unformattedValue.map((item) => {
                    const cleanedvalue = item.benefitValue?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.benefitValue = cleanedvalue
                    }
                    return item
                })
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
            } else {
                const unformattedValue = this.surveyModal.decedentAssets.vehicalDetails;
                unformattedValue.map((item) => {
                    const cleanedvalue = item.mileage?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.mileage = cleanedvalue
                    }
                    return item
                })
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
            responses += 1;
            if (this.surveyModal.decedentAssets.uncashedCheckDetails.length == 0) {
                this.isFormValid = false;
            } else {
                const unformattedValue = this.surveyModal.decedentAssets.uncashedCheckDetails;
                unformattedValue.map((item) => {
                    const cleanedvalue = item.amount?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.amount = cleanedvalue
                    }
                    return item
                })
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
            } else {
                const unformattedValue = this.surveyModal.decedentAssets.valuablePersonalProperties;
                unformattedValue.map((item) => {
                    const cleanedvalue = item.propertyValue?.replace(/[^\d.-]/g, '');
                    if (cleanedvalue) {
                        item.propertyValue = cleanedvalue
                    }
                    return item
                })
            }
        }
        /* this.surveyService.MatterModel.descentAssetQuestionAttempted = responses;*/
    }

    async edit(fruit: string, event: MatChipEditedEvent, fruits: any, empIndex: number) {
        const value = event.value.trim();

        // Remove fruit if it no longer has a name
        if (!value) {
            this.removeCoOwner(fruit, fruits, empIndex);
            return;
        }

        // Edit existing fruit
        const index = fruits.indexOf(fruit);
        if (index >= 0) {
            this.surveyModal.decedentAssets.ownBusinessDetails[index].coOwners[empIndex] = event.value;
        }
        this.updatebusinessDetails();
    }

    textEntered(fruit: any, fruits: string[], empIndex: number): void {

    }

    removeCoOwner(fruit: any, fruits: string[], empIndex: number): void {
        const index = this.surveyModal.decedentAssets.ownBusinessDetails[empIndex].coOwners.indexOf(fruit);

        const businessDetailsArray = this.decedentForm.get('ownBusinessDetails') as FormArray;
        if (index >= 0) {
            //this.ownBusinessDetailsForm.value[empIndex].coOwners.splice(index, 1);
            this.surveyModal.decedentAssets.ownBusinessDetails[empIndex].coOwners.splice(index, 1);
        }

        this.updatebusinessDetails();
    }

    add(event: MatChipInputEvent, fruits: ISurveyBusinessDetailsModel[], empIndex: number): void {
        const value = (event.value || '').trim();
        // Add our fruit

        if (value && this.ownBusinessDetailsForm.value[empIndex].coOwners.length < 5) {
            this.ownBusinessDetailsForm.value[empIndex].coOwners.push(value);
        }
        this.surveyModal.decedentAssets.anyOwnBusiness = this.decedentForm.controls['anyOwnBusiness'].value;
        this.surveyModal.decedentAssets.ownBusinessDetails = [];
        this.surveyModal.decedentAssets.ownBusinessDetails = this.ownBusinessDetailsForm.value;
        this.updatebusinessDetails();
        // Clear the input value
        event.chipInput!.clear();
    }


    coOwner(empIndex: number): any {
        this.ownBusinessDetailsForm.value
        if (this.ownBusinessDetailsForm.value.length > 0 && this.ownBusinessDetailsForm.value[empIndex] != undefined) {
            return this.ownBusinessDetailsForm.value[empIndex].coOwners;
        }
        return this.surveyModal.decedentAssets.ownBusinessDetails[empIndex].coOwners;
    }

    removeValidators(formDetails: any, key: any) {
        this.decedentForm.get(`${key}`)?.valueChanges.subscribe((value) => {
            const vehicalDetailsArray = this.decedentForm.get(`${formDetails}`) as FormArray;
            if (!value) {
                // If 'No' is selected, clear the vehicalDetails FormArray
                while (vehicalDetailsArray.length > 0) {
                    vehicalDetailsArray.clearValidators();
                }
            }
        });
    }

    addValidators(formDetails: any, key: any) {
        this.decedentForm.get(`${key}`)?.valueChanges.subscribe((value) => {
            const vehicalDetailsArray = this.decedentForm.get(`${formDetails}`) as FormArray;
            if (!value) {
                // If 'No' is selected, clear the vehicalDetails FormArray
                while (vehicalDetailsArray.length > 0) {
                    vehicalDetailsArray.addValidators(Validators.required);
                }
            }
        });
    }


    validateNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;

        if (charCode == 46 || charCode == 190) {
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
    validateOnlyNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false
        }
        return true
    }

    validateNoRoundOff(e: any, index: number, formfield: string, formArrayName: string) {
        if (e.target.value == '') {
            console.log('');
        }
        else {
            const unFormattedValue = e.target.value.replace(',', '');
            const decimalFixedValue = Number.parseFloat(unFormattedValue).toFixed(2);
            e.target.value = decimalFixedValue;
            e.target.value = this.getFormattedValue(index, formfield, formArrayName);
        }
    }

    validateNoRoundOffForFields(e: any) {
        if (e.target.value == '') {
            return
        }
        else {
            const unFormattedValue = e.target.value.replace(',', '');
            const decimalFixedValue = Number.parseFloat(unFormattedValue).toFixed(2);
            e.target.value = decimalFixedValue;
            e.target.value = this.getFormattedValueForFields(unFormattedValue);
        }

    }

    getFormattedValueForFields(decimalFixedValue: string): string {
        const unformattedValue: string = decimalFixedValue;
        const cleanedValue = unformattedValue.replace(/[^\d.-]/g, '');

        if (cleanedValue !== '' && !isNaN(+cleanedValue)) {
            const formattedValue = this.currencyPipe.transform(+cleanedValue, 'USD', 'symbol', '1.2-2', 'en-US') || '';
            return formattedValue.replace(/\$/g, '');
        }
        return '';
    }

    validateString(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return true
        }
        return false
    }

    gettingYearValues() {
        for (let index = this.year; index >= 1937; index--) {
            this.yearList.push(index);
        }
    }

    onPropertyChange(propertyName: keyof IDetail) {
        const propertyValue = this.surveyModal.openingClientDetails[propertyName];

        // Remove commas from the value (if present)
        const numericValue = +propertyValue.replace(/,/g, ''); // Convert the string to a number

        // Check if the numericValue is a valid number
        if (!isNaN(numericValue)) {
            // Use currencyPipe to format the value as USD
            const formattedValue = this.currencyPipe.transform(numericValue, 'USD', '', '1.0-2', 'en-US') || '';

            // Assign the formatted value back to the property
            this.surveyModal.openingClientDetails[propertyName] = formattedValue;
        } else {
            //console.error(`Invalid numeric value: ${propertyValue}`);
        }
    }

    private populateIncomeDetails() {
        this.vehicalsInfoData.nonRentalIncomes?.map(expected => this.createIncomeFormGroup(expected))
        const formArray = this.decedentForm.get('nonRentalIncomes') as FormArray;
        this.decedentForm.setControl('nonRentalIncomes', formArray);
    }

    private createIncomeFormGroup(expected: ISurveyExpectedIncomeDetailsModel): FormGroup {
        return this.$fb.group({
            incomeSource: [expected?.incomeSource, [Validators.required]],
            amount: [expected.amount, [Validators.required]],
            frequency: [expected.frequency, [Validators.required]],
            isDrafted: [expected.isDrafted],
            soldTransferUsers: [expected.soldTransferUsers ?? []],
            soldTransferStatus: [expected.soldTransferStatus],
            soldTransferAttachments: [expected.soldTransferAttachments ?? []],
        });
    }

    updateIncomeDetails() {
        this.decedentForm.controls['isNonRentalIncome'].setValue(this.surveyModal.decedentAssets.isNonRentalIncome);
        const expectedArray: any = this.surveyModal.decedentAssets.nonRentalIncomes?.map(expected => this.$fb.group({
            incomeSource: [expected?.incomeSource, [Validators.required]],
            amount: [expected.amount != undefined ? this.currencyPipe.transform(expected.amount?.replace(',', ''), 'USD', '', '1.0-2', 'en-US') || '' : "", [Validators.required]],
            frequency: [expected.frequency, [Validators.required]],
            isDrafted: [expected.isDrafted],
            soldTransferUsers: [expected.soldTransferUsers ?? []],
            soldTransferStatus: [expected.soldTransferStatus],
            soldTransferAttachments: [expected.soldTransferAttachments ?? []],
            soldDistribution: [expected.soldDistribution],
            salePending: [expected.salePending],
            assetTransferringStatus: [expected.assetTransferringStatus],
        }));
        this.decedentForm.setControl('nonRentalIncomes', this.$fb.array(expectedArray));
    }

    addNonRentalIncomeDetails() {
        const vehicalDetailsArray = this.decedentForm.get('nonRentalIncomes') as FormArray;
        vehicalDetailsArray.push(this.createIncomeFormGroup(new ISurveyExpectedIncomeDetailsModel()));
        vehicalDetailsArray.controls.forEach((control) => {
            control.get("incomeSource")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
            control.get("frequency")?.addValidators(Validators.required);
        });
    }

    removeRentalIncome(index: any) {
        const vehicalDetailsArray = this.decedentForm.get('nonRentalIncomes') as FormArray;
        vehicalDetailsArray.removeAt(index);
        vehicalDetailsArray.controls.forEach((control) => {
            control.get("incomeSource")?.addValidators(Validators.required);
            control.get("amount")?.addValidators(Validators.required);
            control.get("frequency")?.addValidators(Validators.required);
        });
    }

    addItemRetirement(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForRetirement = newItem;
        this.surveyModal.decedentAssets.vehicalDetails[index].vehicalAttachments = [];
        this.surveyModal.decedentAssets.vehicalDetails[index].vehicalAttachments = (newItem);
        this.saveOpeningSurveyByFetchFromVehicle();

    }
    getVehicleDetail(index: number) {
        if (this.vehicalDetailsForm.controls[index].get('vehicalAttachments') != null)
            return this.vehicalDetailsForm.controls[index].get('vehicalAttachments')?.value;
        else
            return this.fileListToBeReturnedForRetirement;
    }
    isReadOnly(fruits: string[]): boolean {
        if (fruits.length < 5) {
            return false;
        }
        else {
            return true;
        }
    }

    changeInValue(index: number) {
        const businessDetailsArray = this.decedentForm.get('ownBusinessDetails') as FormArray;
        if (businessDetailsArray.length > 0 && businessDetailsArray.controls.length > 0) {
            this.surveyModal.decedentAssets.ownBusinessDetails[index].businessType = businessDetailsArray.controls[index].value.businessType;
            this.surveyModal.decedentAssets.ownBusinessDetails[index].businessName = businessDetailsArray.controls[index].value.businessName;
        }
    }

    changePlaceHolder(fruits: string[]): string {
        if (fruits.length < 5) {
            return "New Co-owner...";
        }
        else {
            return "Up to 5 Allowed...";
        }
    }

    getDocumentName(getDocumentName: string, index: string) {
        return this.name
    }

    deleteFile(i: number, fileName: string, documentType: number, list: IAttachment[], i2: number) {
        if (confirm("Are you sure to delete the file " + fileName)) {
            if (documentType == 1) {
                list.splice(i2, 1);
            }
            else if (documentType == 2) {
                list.splice(i2, 1);
            }
            this.surveyModal.decedentAssets.vehicalDetails[i].vehicalAttachments = [];
            this.surveyModal.decedentAssets.vehicalDetails[i].vehicalAttachments = (list);
            //this.saveOpeningSurveyByFetchWithDelete();
        }

    }

    deleteFileForRealEstate(i: number, fileName: string, documentType: number, list: IAttachment[], i2: number) {
        if (confirm("Are you sure to delete the file " + fileName)) {
            if (documentType == 1) {
                list.splice(i2, 1);
            }
            else if (documentType == 2) {
                list.splice(i2, 1);
            }
            this.surveyModal.decedentAssets.realEstates[i].realAssetAttachments = [];
            this.surveyModal.decedentAssets.realEstates[i].realAssetAttachments = (list);
            //this.saveOpeningSurveyByFetchWithDelete();
        }

    }

    downloadFile(key: string, fileName: string) {
        this.loader.setFileLoading(true);
        this._uploadService.downloadFile(key, this.s3BucketModel).then(response => {
            // Handle the file download here

            const uint8Array = response.Body;
            const blob = new Blob([uint8Array]);
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(blob);
            downloadLink.download = fileName;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            this.loader.setFileLoading(false);
        })
            .catch(error => {
                console.error('Error downloading file:', error);
                this.loader.setFileLoading(false);
            });;
    }


    async isFullyAttempted(): Promise<boolean> {
        return this._questionAttempted.checkForDecedentAssetInformation(this.surveyModal.decedentAssets);
    }

    async viewDoc(file: IAttachment) {
        const downloadModel = new IDownloadModel();
        downloadModel.file = file;
        downloadModel.s3BucketModel = this.s3BucketModel;
        const dialogRef = this.dialog.open(FileViewerComponent, {
            width: '700px',
            height: '700px',
            data: {
                downloadModel
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (!result) {
                window.self.close();
            }
        })
    }

    addownBusinessDetailsDataOnYes() {

        const businessDetailsArray = this.decedentForm.get('ownBusinessDetails') as FormArray;
        if (businessDetailsArray.length == 0 || businessDetailsArray == null) {
            businessDetailsArray.push(this.createBusinessFormGroupNew(new ISurveyBusinessDetailsModel()));
            const value = new ISurveyBusinessDetailsModel();
            value.savedFrom = "OpeningSurvey";
            this.surveyModal.decedentAssets.ownBusinessDetails?.push(value);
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

    async checkForCheckBoxValue() {
        this.surveyModal.isMoreAssets = false;
        const vehicleDetails = this.surveyModal.decedentAssets.vehicalDetails.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (vehicleDetails != undefined && vehicleDetails.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }


        const realEstateDetails = this.surveyModal.decedentAssets.realEstates.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (realEstateDetails != undefined && realEstateDetails.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }


        const bankAccountDetails = this.surveyModal.decedentAssets.bankDetails.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (bankAccountDetails != undefined && bankAccountDetails.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }

        const unCheckedDetails = this.surveyModal.decedentAssets.uncashedCheckDetails.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (unCheckedDetails != undefined && unCheckedDetails.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }


        const businessDetails = this.surveyModal.decedentAssets.ownBusinessDetails.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (businessDetails != undefined && businessDetails.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }

        const investmentDetails = this.surveyModal.decedentAssets.investmentDetails.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (investmentDetails != undefined && investmentDetails.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }


        const lifeInsurance = this.surveyModal.decedentAssets.lifeInsurancePolicies.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (lifeInsurance != undefined && lifeInsurance.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }


        const personalPrperty = this.surveyModal.decedentAssets.valuablePersonalProperties.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (personalPrperty != undefined && personalPrperty.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }


        const expectedMoneyDetails = this.surveyModal.decedentAssets.expectedMoneyDetails.filter(x => x.savedFrom == "newlyDiscoveredAssets");
        if (expectedMoneyDetails != undefined && expectedMoneyDetails.length > 0) {
            this.surveyModal.isMoreAssets = true;
        }


    }

    async changeInValueOfInvestment(index: number) {
        const numberOfStocks = this.investmentDetailsForm.controls[index].get("numberOfStocks")?.value;
        const perUnitValue = this.investmentDetailsForm.controls[index].get("perUnitValue")?.value;
        const currentValue = this.investmentDetailsForm.controls[index].get("currentValue")?.value;
        if (numberOfStocks != null && perUnitValue != null && numberOfStocks != "" && perUnitValue != "") {
            const value = Number(numberOfStocks) * Number(perUnitValue);
            this.investmentDetailsForm.controls[index].get("currentValue")?.setValue(value.toString());
        }
    }

    getFormattedValue1(formfield: string): string {

        const unformattedValue: string = formfield;
        const cleanedValue = unformattedValue.replace(/[^\d.-]/g, '');

        if (cleanedValue !== '' && !isNaN(+cleanedValue)) {
            const formattedValue = this.currencyPipe.transform(+cleanedValue, 'USD', 'symbol', '1.2-2', 'en-US') || '';
            return formattedValue.replace(/\$/g, '');
        }
        return '';

    }


    async valuesForInTangibleInTangibleRealValues() {
        if (this.inventorySurveyModal.inventoryClientDetails == undefined) {
            this.inventorySurveyModal.inventoryClientDetails = new ISurveyInventoryClientDetail();
        }

        if (this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty == null || this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty == "" || this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty == "0.00" || this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty == "0") {
            const value = this.tangableService.checkForInTangibleValue(this.surveyModal.decedentAssets);
            if (value != undefined && value != "") {
                this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty = this.getFormattedValue1(value.toString());
            }
            if (value == 0) {
                this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty = "0.00";
            }
        }
        else {
            if (this.inventorySurveyModal.inventoryClientDetails != null && this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty != "") {
                const value = this.tangableService.checkForInTangibleValue(this.surveyModal.decedentAssets);
                if (value != undefined && value != "") {
                    this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty = this.getFormattedValue1(value.toString());
                }
                if (value == 0) {
                    this.inventorySurveyModal.inventoryClientDetails.inTangiblePersonalProperty = "0.00";
                }
            }
        }
    }

    async valuesForRealPropertyValues() {
        if (this.inventorySurveyModal.inventoryClientDetails == undefined) {
            this.inventorySurveyModal.inventoryClientDetails = new ISurveyInventoryClientDetail();
        }
        if (this.inventorySurveyModal.inventoryClientDetails.realEstate == null || this.inventorySurveyModal.inventoryClientDetails.realEstate == "" || this.inventorySurveyModal.inventoryClientDetails.realEstate == "0.00" || this.inventorySurveyModal.inventoryClientDetails.realEstate == "0") {
            const value = this.tangableService.checkForRealEstateValue(this.surveyModal.decedentAssets);
            if (value != undefined && value != "") {
                this.inventorySurveyModal.inventoryClientDetails.realEstate = this.getFormattedValue1(value.toString());
            }
            if (value == 0) {
                this.inventorySurveyModal.inventoryClientDetails.realEstate = "0.00";
            }
        }
        else {
            if (this.inventorySurveyModal.inventoryClientDetails != null && this.inventorySurveyModal.inventoryClientDetails.realEstate != "") {
                const value = this.tangableService.checkForRealEstateValue(this.surveyModal.decedentAssets);
                if (value != undefined && value != "") {
                    this.inventorySurveyModal.inventoryClientDetails.realEstate = this.getFormattedValue1(value.toString());
                }
                if (value == 0) {
                    this.inventorySurveyModal.inventoryClientDetails.realEstate = "0.00";
                }
            }
        }
    }

    async valuesForTangibleInTangibleRealValues() {
        if (this.inventorySurveyModal.inventoryClientDetails == undefined) {
            this.inventorySurveyModal.inventoryClientDetails = new ISurveyInventoryClientDetail();
        }
        if (this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty == null || this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty == "" || this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty == "0.00" || this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty == "0") {
            const value = this.tangableService.checkForTangibleValue(this.surveyModal.decedentAssets);
            if (value != undefined && value != "") {
                this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty = this.getFormattedValue1(value.toString());
            }
            if (value == 0) {
                this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty = "0.00";
            }
        }
        else {
            if (this.inventorySurveyModal.inventoryClientDetails != null && this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty != "") {
                const value = this.tangableService.checkForTangibleValue(this.surveyModal.decedentAssets);
                if (value != undefined && value != "") {
                    this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty = this.getFormattedValue1(value.toString());
                }
                if (value == 0) {
                    this.inventorySurveyModal.inventoryClientDetails.tangiblePersonalProperty = "0.00";
                }
            }
        }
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


    onCountySelect(value: any, spouseDetails: any, index: number): void {
        this.RealEstatesForm.controls[index].get('county')?.patchValue(value);
        spouseDetails.county = value;
    }

    private checkVehicleSaveAsDraft(): void {
        const vehicalDetailsArray = this.decedentForm.get('vehicalDetails') as FormArray;
        vehicalDetailsArray.controls.forEach((control, index) => {
            const vehicalFormGroup = control as FormGroup;
            const isDrafted = vehicalFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                vehicalFormGroup.get('type')?.clearValidators();
                vehicalFormGroup.get('make')?.clearValidators();
                vehicalFormGroup.get('year')?.clearValidators();
                vehicalFormGroup.get('serialNo')?.clearValidators();
            } else {
                vehicalFormGroup.get('type')?.setValidators([Validators.required]);
                vehicalFormGroup.get('make')?.setValidators([Validators.required]);
                vehicalFormGroup.get('year')?.setValidators([Validators.required]);
                //vehicalFormGroup.get('serialNo')?.setValidators([Validators.required]);
            }
            vehicalFormGroup.get('type')?.updateValueAndValidity();
            vehicalFormGroup.get('make')?.updateValueAndValidity();
            vehicalFormGroup.get('year')?.updateValueAndValidity();
            vehicalFormGroup.get('serialNo')?.updateValueAndValidity();
        });
    }

    private checkRealEstateSaveAsDraft(): void {
        const realEstateDetailsArray = this.decedentForm.get('realEstates') as FormArray;
        realEstateDetailsArray.controls.forEach((control, index) => {
            const realEstateFormGroup = control as FormGroup;
            const isDrafted = realEstateFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                realEstateFormGroup.get('streetAddress1')?.clearValidators();
                realEstateFormGroup.get('country')?.clearValidators();
                realEstateFormGroup.get('city')?.clearValidators();
                realEstateFormGroup.get('state')?.clearValidators();
                realEstateFormGroup.get('zipCode')?.clearValidators();
                realEstateFormGroup.get('addressType')?.clearValidators();
                // realEstateFormGroup.get('county')?.clearValidators();
            } else {
                realEstateFormGroup.get('streetAddress1')?.setValidators([Validators.required]);
                realEstateFormGroup.get('country')?.setValidators([Validators.required]);
                realEstateFormGroup.get('city')?.setValidators([Validators.required]);
                realEstateFormGroup.get('state')?.setValidators([Validators.required]);
                realEstateFormGroup.get('zipCode')?.setValidators([Validators.required]);
                realEstateFormGroup.get('addressType')?.setValidators([Validators.required]);
                // realEstateFormGroup.get('county')?.setValidators([Validators.required]);
            }
            realEstateFormGroup.get('streetAddress1')?.updateValueAndValidity();
            realEstateFormGroup.get('country')?.updateValueAndValidity();
            realEstateFormGroup.get('city')?.updateValueAndValidity();
            realEstateFormGroup.get('state')?.updateValueAndValidity();
            realEstateFormGroup.get('zipCode')?.updateValueAndValidity();
            realEstateFormGroup.get('addressType')?.updateValueAndValidity();
            // realEstateFormGroup.get('county')?.updateValueAndValidity();
        });
    }

    private checkNonRentalSaveAsDraft(): void {
        const incomeFormArray = this.decedentForm.get('nonRentalIncomes') as FormArray;
        incomeFormArray.controls.forEach((control, index) => {
            const incomeFormGroup = control as FormGroup;
            const isDrafted = incomeFormGroup.get('isDrafted')?.value;

            if (isDrafted) {
                incomeFormGroup.get('amount')?.clearValidators();
                incomeFormGroup.get('frequency')?.clearValidators();
                incomeFormGroup.get('incomeSource')?.clearValidators();
            } else {
                incomeFormGroup.get('amount')?.setValidators([Validators.required]);
                incomeFormGroup.get('frequency')?.setValidators([Validators.required]);
                incomeFormGroup.get('incomeSource')?.setValidators([Validators.required]);
            }

            incomeFormGroup.get('amount')?.updateValueAndValidity();
            incomeFormGroup.get('frequency')?.updateValueAndValidity();
            incomeFormGroup.get('incomeSource')?.updateValueAndValidity();
        });
    }

    private checkBankSaveAsDraft(): void {
        const bankFormArray = this.decedentForm.get('bankDetails') as FormArray;
        bankFormArray.controls.forEach((control, index) => {
            const bankFormGroup = control as FormGroup;
            const isDrafted = bankFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                bankFormGroup.get('bankName')?.clearValidators();
            } else {
                bankFormGroup.get('bankName')?.setValidators([Validators.required]);
            }
            bankFormGroup.get('bankName')?.updateValueAndValidity();
        });
    }

    private checkUncashedSaveAsDraft(): void {
        const uncashedCheckDetailsArray = this.decedentForm.get('uncashedCheckDetails') as FormArray;
        uncashedCheckDetailsArray.controls.forEach((control, index) => {
            const uncashedCheckFormGroup = control as FormGroup;
            const isDrafted = uncashedCheckFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                uncashedCheckFormGroup.get('payerName')?.clearValidators();
                uncashedCheckFormGroup.get('amount')?.clearValidators();
            } else {
                uncashedCheckFormGroup.get('payerName')?.setValidators([Validators.required]);
                uncashedCheckFormGroup.get('amount')?.setValidators([Validators.required]);
            }
            uncashedCheckFormGroup.get('payerName')?.updateValueAndValidity();
            uncashedCheckFormGroup.get('amount')?.updateValueAndValidity();
        });
    }

    private checkBusinessSaveAsDraft(): void {
        const businessDetailsArray = this.decedentForm.get('ownBusinessDetails') as FormArray;
        businessDetailsArray.controls.forEach((control, index) => {
            const businessFormGroup = control as FormGroup;
            const isDrafted = businessFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                businessFormGroup.get('businessName')?.clearValidators();
                businessFormGroup.get('businessType')?.clearValidators();
            } else {
                businessFormGroup.get('businessName')?.setValidators([Validators.required]);
                businessFormGroup.get('businessType')?.setValidators([Validators.required]);
            }
            businessFormGroup.get('businessName')?.updateValueAndValidity();
            businessFormGroup.get('businessType')?.updateValueAndValidity();
        });
    }

    private checkInvestmentSaveAsDraft(): void {
        const investmentDetailsArray = this.decedentForm.get('investmentDetails') as FormArray;
        investmentDetailsArray.controls.forEach((control, index) => {
            const investmentFormGroup = control as FormGroup;
            const isDrafted = investmentFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                control.get('investmentName')?.clearValidators();
                control.get('currentValue')?.clearValidators();
            } else {
                control.get('investmentName')?.setValidators([Validators.required]);
                control.get('currentValue')?.setValidators([Validators.required]);
            }
            control.get('investmentName')?.updateValueAndValidity();
            control.get('currentValue')?.updateValueAndValidity();
        });
    }

    private checkInsuranceSaveAsDraft(): void {
        const insuranceDetailsArray = this.decedentForm.get('lifeInsurancePolicies') as FormArray;
        insuranceDetailsArray.controls.forEach((control, index) => {
            const insuranceFormGroup = control as FormGroup;
            const isDrafted = insuranceFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                control.get('policyName')?.clearValidators();
                control.get('benefitValue')?.clearValidators();
                control.get('beneficiaryName')?.clearValidators();
            } else {
                control.get('policyName')?.setValidators([Validators.required]);
                control.get('benefitValue')?.setValidators([Validators.required]);
                control.get('beneficiaryName')?.setValidators([Validators.required]);
            }
            control.get('policyName')?.updateValueAndValidity();
            control.get('benefitValue')?.updateValueAndValidity();
            control.get('beneficiaryName')?.updateValueAndValidity();
        });
    }

    private checkPersonalSaveAsDraft(): void {
        const personalDetailsArray = this.decedentForm.get('valuablePersonalProperties') as FormArray;
        personalDetailsArray.controls.forEach((control, index) => {
            const personalFormGroup = control as FormGroup;
            const isDrafted = personalFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                control.get('propertyName')?.clearValidators();
            } else {
                control.get('propertyName')?.setValidators([Validators.required]);
            }
            control.get('propertyName')?.updateValueAndValidity();
        });
    }

    private checkExpectedSaveAsDraft(): void {
        const expectedMoneyDetailsArray = this.decedentForm.get('expectedMoneyDetails') as FormArray;
        expectedMoneyDetailsArray.controls.forEach((control, index) => {
            const expectedMoneyFormGroup = control as FormGroup;
            const isDrafted = expectedMoneyFormGroup.get('isDrafted')?.value;
            if (isDrafted) {
                control.get('caseName')?.clearValidators();
                control.get('expectedAmount')?.clearValidators();
                control.get('expectedDate')?.clearValidators();
            } else {
                control.get('caseName')?.setValidators([Validators.required]);
                control.get('expectedAmount')?.setValidators([Validators.required]);
                control.get('expectedDate')?.setValidators([Validators.required]);
            }
            control.get('caseName')?.updateValueAndValidity();
            control.get('expectedAmount')?.updateValueAndValidity();
            control.get('expectedDate')?.updateValueAndValidity();
        });
    }

    onVehicleSaveAsDraftChange(index: number): void {
        const vehicalDetailsArray = this.decedentForm.get('vehicalDetails') as FormArray;
        const vehicalDetailsGroup = vehicalDetailsArray.at(index) as FormGroup;
        const isDrafted = vehicalDetailsGroup.get('isDrafted')?.value;

        if (isDrafted) {
            vehicalDetailsGroup.get('type')?.clearValidators();
            vehicalDetailsGroup.get('year')?.clearValidators();
            vehicalDetailsGroup.get('make')?.clearValidators();
            vehicalDetailsGroup.get('serialNo')?.clearValidators();
        } else {
            vehicalDetailsGroup.get('type')?.setValidators([Validators.required]);
            vehicalDetailsGroup.get('year')?.setValidators([Validators.required]);
            vehicalDetailsGroup.get('make')?.setValidators([Validators.required]);
            //vehicalDetailsGroup.get('serialNo')?.setValidators([Validators.required]);
        }
        vehicalDetailsGroup.get('type')?.updateValueAndValidity();
        vehicalDetailsGroup.get('year')?.updateValueAndValidity();
        vehicalDetailsGroup.get('make')?.updateValueAndValidity();
        vehicalDetailsGroup.get('serialNo')?.updateValueAndValidity();
    }

    onNonRentalSaveAsDraftChange(index: number): void {
        const incomeFormArray = this.decedentForm.get('nonRentalIncomes') as FormArray;
        const incomeFormGroup = incomeFormArray.at(index) as FormGroup;
        const isDrafted = incomeFormGroup.get('isDrafted')?.value;

        if (isDrafted) {
            incomeFormGroup.get('amount')?.clearValidators();
            incomeFormGroup.get('frequency')?.clearValidators();
            incomeFormGroup.get('incomeSource')?.clearValidators();
        } else {
            incomeFormGroup.get('amount')?.setValidators([Validators.required]);
            incomeFormGroup.get('frequency')?.setValidators([Validators.required]);
            incomeFormGroup.get('incomeSource')?.setValidators([Validators.required]);
        }

        incomeFormGroup.get('amount')?.updateValueAndValidity();
        incomeFormGroup.get('frequency')?.updateValueAndValidity();
        incomeFormGroup.get('incomeSource')?.updateValueAndValidity();
    }

    onRealEstateSaveAsDraftChange(index: number): void {
        const realEstateFormArray = this.decedentForm.get('realEstates') as FormArray;
        const realEstateFormGroup = realEstateFormArray.at(index) as FormGroup;
        const isDrafted = realEstateFormGroup.get('isDrafted')?.value;

        if (isDrafted) {
            realEstateFormGroup.get('streetAddress1')?.clearValidators();
            realEstateFormGroup.get('country')?.clearValidators();
            realEstateFormGroup.get('city')?.clearValidators();
            realEstateFormGroup.get('state')?.clearValidators();
            realEstateFormGroup.get('zipCode')?.clearValidators();
            realEstateFormGroup.get('addressType')?.clearValidators();
            // realEstateFormGroup.get('county')?.clearValidators();
        } else {
            realEstateFormGroup.get('streetAddress1')?.setValidators([Validators.required]);
            realEstateFormGroup.get('country')?.setValidators([Validators.required]);
            realEstateFormGroup.get('city')?.setValidators([Validators.required]);
            realEstateFormGroup.get('state')?.setValidators([Validators.required]);
            realEstateFormGroup.get('zipCode')?.setValidators([Validators.required]);
            realEstateFormGroup.get('addressType')?.setValidators([Validators.required]);
            // realEstateFormGroup.get('county')?.setValidators([Validators.required]);
        }

        realEstateFormGroup.get('streetAddress1')?.updateValueAndValidity();
        realEstateFormGroup.get('country')?.updateValueAndValidity();
        realEstateFormGroup.get('city')?.updateValueAndValidity();
        realEstateFormGroup.get('state')?.updateValueAndValidity();
        realEstateFormGroup.get('zipCode')?.updateValueAndValidity();
        realEstateFormGroup.get('addressType')?.updateValueAndValidity();
        // realEstateFormGroup.get('county')?.updateValueAndValidity();
    }

    onBankSaveAsDraftChange(index: number): void {
        const bankFormArray = this.decedentForm.get('bankDetails') as FormArray;
        const bankFormGroup = bankFormArray.at(index) as FormGroup;
        const isDrafted = bankFormGroup.get('isDrafted')?.value;

        if (isDrafted) {
            bankFormGroup.get('bankName')?.clearValidators();
        } else {
            bankFormGroup.get('bankName')?.setValidators([Validators.required]);
        }

        bankFormGroup.get('bankName')?.updateValueAndValidity();
    }

    onUncashedSaveAsDraftChange(index: number): void {
        const uncashed = this.decedentForm.get('uncashedCheckDetails') as FormArray;
        const uncashedGroup = uncashed.at(index) as FormGroup;
        const isDrafted = uncashedGroup.get('isDrafted')?.value;

        if (isDrafted) {
            uncashedGroup.get('payerName')?.clearValidators();
            uncashedGroup.get('amount')?.clearValidators();
        } else {
            uncashedGroup.get('payerName')?.setValidators([Validators.required]);
            uncashedGroup.get('amount')?.setValidators([Validators.required]);
        }
        uncashedGroup.get('payerName')?.updateValueAndValidity();
        uncashedGroup.get('amount')?.updateValueAndValidity();
    }

    onBusinessSaveAsDraftChange(index: number): void {
        const businessDetails = this.decedentForm.get('ownBusinessDetails') as FormArray;
        const businessGroup = businessDetails.at(index) as FormGroup;
        const isDrafted = businessGroup.get('isDrafted')?.value;

        if (isDrafted) {
            businessGroup.get('businessName')?.clearValidators();
            businessGroup.get('businessType')?.clearValidators();
        } else {
            businessGroup.get('businessName')?.setValidators([Validators.required]);
            businessGroup.get('businessType')?.setValidators([Validators.required]);
        }
        businessGroup.get('businessName')?.updateValueAndValidity();
        businessGroup.get('businessType')?.updateValueAndValidity();
    }

    onInvestmentSaveAsDraftChange(index: number): void {
        const investmentDetails = this.decedentForm.get('investmentDetails') as FormArray;
        const investmentGroup = investmentDetails.at(index) as FormGroup;
        const isDrafted = investmentGroup.get('isDrafted')?.value;

        if (isDrafted) {
            investmentGroup.get('investmentName')?.clearValidators();
            investmentGroup.get('currentValue')?.clearValidators();
        } else {
            investmentGroup.get('investmentName')?.setValidators([Validators.required]);
            investmentGroup.get('currentValue')?.setValidators([Validators.required]);
        }
        investmentGroup.get('investmentName')?.updateValueAndValidity();
        investmentGroup.get('currentValue')?.updateValueAndValidity();
    }

    onLifeInsuranceSaveAsDraftChange(index: number): void {
        const insuranceDetails = this.decedentForm.get('lifeInsurancePolicies') as FormArray;
        const insuranceGroup = insuranceDetails.at(index) as FormGroup;
        const isDrafted = insuranceGroup.get('isDrafted')?.value;

        if (isDrafted) {
            insuranceGroup.get('policyName')?.clearValidators();
            insuranceGroup.get('benefitValue')?.clearValidators();
            insuranceGroup.get('beneficiaryName')?.clearValidators();
        } else {
            insuranceGroup.get('policyName')?.setValidators([Validators.required]);
            insuranceGroup.get('benefitValue')?.setValidators([Validators.required]);
            insuranceGroup.get('beneficiaryName')?.setValidators([Validators.required]);
        }
        insuranceGroup.get('policyName')?.updateValueAndValidity();
        insuranceGroup.get('benefitValue')?.updateValueAndValidity();
        insuranceGroup.get('beneficiaryName')?.updateValueAndValidity();
    }

    onPersonalPropertySaveAsDraftChange(index: number): void {
        const personalDetails = this.decedentForm.get('valuablePersonalProperties') as FormArray;
        const personalGroup = personalDetails.at(index) as FormGroup;
        const isDrafted = personalGroup.get('isDrafted')?.value;

        if (isDrafted) {
            personalGroup.get('propertyName')?.clearValidators();
        } else {
            personalGroup.get('propertyName')?.setValidators([Validators.required]);
        }
        personalGroup.get('propertyName')?.updateValueAndValidity();
    }

    onExpectedMoneySaveAsDraftChange(index: number): void {
        const expectedMoneyDetails = this.decedentForm.get('expectedMoneyDetails') as FormArray;
        const expectedMoneyGroup = expectedMoneyDetails.at(index) as FormGroup;
        const isDrafted = expectedMoneyGroup.get('isDrafted')?.value;

        if (isDrafted) {
            expectedMoneyGroup.get('caseName')?.clearValidators();
            expectedMoneyGroup.get('expectedAmount')?.clearValidators();
            expectedMoneyGroup.get('expectedDate')?.clearValidators();
        } else {
            expectedMoneyGroup.get('caseName')?.setValidators([Validators.required]);
            expectedMoneyGroup.get('expectedAmount')?.setValidators([Validators.required]);
            expectedMoneyGroup.get('expectedDate')?.setValidators([Validators.required]);
        }
        expectedMoneyGroup.get('caseName')?.updateValueAndValidity();
        expectedMoneyGroup.get('expectedAmount')?.updateValueAndValidity();
        expectedMoneyGroup.get('expectedDate')?.updateValueAndValidity();
    }

    checkForUniqueSerialNo(): boolean {
        const serialNoSet = new Set<string>();
        const formArray = this.decedentForm.get('vehicalDetails') as FormArray;
        let isSingleValuePresent = false;
        for (const vehicle of formArray.controls) {
            if (vehicle.get('serialNo') != undefined && vehicle.get('serialNo')?.value != "") {
                if (serialNoSet.has(vehicle?.get('serialNo')?.value)) {
                    const vehicalDetailsFilter = formArray.controls.filter(x => x?.get('serialNo')?.value == vehicle?.get('serialNo')?.value);
                    if (vehicalDetailsFilter.length > 0) {
                        isSingleValuePresent = true;
                        this.isSubmitted = true;
                        vehicalDetailsFilter.forEach((x: any) => {
                            x.get('isDuplicateSerialNo')?.setValue(true);
                        });
                    }
                    else {
                        this.isSubmitted = false;
                        formArray.controls.forEach((x: any) => {
                            x.get('isDuplicateSerialNo')?.setValue(false);
                        });
                    }
                    this.decedentForm.updateValueAndValidity();
                    return false; // Duplicate found
                }
                serialNoSet.add(vehicle?.get('serialNo')?.value);
                this.decedentForm.updateValueAndValidity();
            }


        }
        if (!isSingleValuePresent) {
            formArray.controls.forEach((x: any) => {
                x.get('isDuplicateSerialNo')?.setValue(false);
            });
        }
        this.decedentForm.updateValueAndValidity();
        return true; // All serialNo are unique
    }

    checkForUniqueTitleNo(): boolean {
        const serialNoSet = new Set<string>();
        let isSingleValuePresent = false;
        const formArray = this.decedentForm.get('vehicalDetails') as FormArray;
        for (const vehicle of formArray.controls) {

            if (vehicle.get('titleNo') != undefined && vehicle.get('titleNo')?.value != "") {
                if (serialNoSet.has(vehicle?.get('titleNo')?.value)) {
                    const vehicalDetailsFilter = formArray.controls.filter(x => x?.get('titleNo')?.value == vehicle?.get('titleNo')?.value && vehicle.get('titleNo')?.value != "" && x?.get('titleNo')?.value != "");
                    if (vehicalDetailsFilter.length > 0) {
                        isSingleValuePresent = true;
                        this.isSubmitted = true;
                        vehicalDetailsFilter.forEach((x: any) => {
                            x.get('isDuplicateTitleNo')?.setValue(true);
                        });
                    }
                    else {
                        this.isSubmitted = false;
                        formArray.controls.forEach((x: any) => {
                            x.get('isDuplicateTitleNo')?.setValue(false);
                        });
                    }
                    this.decedentForm.updateValueAndValidity();
                    return false; // Duplicate found
                }
                serialNoSet.add(vehicle?.get('titleNo')?.value);
                this.decedentForm.updateValueAndValidity();
            }

            if (!isSingleValuePresent) {
                formArray.controls.forEach((x: any) => {
                    x.get('isDuplicateTitleNo')?.setValue(false);
                });
            }

        }
        this.decedentForm.updateValueAndValidity();
        return true; // All serialNo are unique
    }


    removeField() {
        let vehicalDetailsArray = this.decedentForm.get('vehicalDetails') as FormArray;
        vehicalDetailsArray.controls.forEach((control) => {
            (control as FormGroup).removeControl('isDuplicateSerialNo');
        });

        vehicalDetailsArray = this.decedentForm.get('vehicalDetails') as FormArray;
        vehicalDetailsArray.controls.forEach((control) => {
            (control as FormGroup).removeControl('isDuplicateTitleNo');
        });
    }

    getRealEstateDetail(index: number) {
        if (this.RealEstatesForm.controls[index].get('realAssetAttachments') != null)
            return this.RealEstatesForm.controls[index].get('realAssetAttachments')?.value;
        else
            return this.fileListToBeReturnedForRetirement;
    }

    addItemRealEstate(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForRealEstate = newItem;
        this.surveyModal.decedentAssets.realEstates[index].realAssetAttachments = [];
        this.surveyModal.decedentAssets.realEstates[index].realAssetAttachments = (newItem);
        this.saveOpeningSurveyByFetchFromVehicle();

    }

    removeRentalData(index: number) {
        const realEstateList = this.decedentForm.get('realEstates') as FormArray;
        const formGroup = realEstateList.controls[index] as FormGroup;
        if (!formGroup.get('isRentalIncomeFromProperty')?.value) {
            formGroup.get('frequency')?.patchValue("");
            formGroup.get('amount')?.patchValue("");
           
            formGroup.get('amount')?.addValidators(Validators.required);
            formGroup.get('frequency')?.addValidators(Validators.required);
        }
        else {
            formGroup.get('amount')?.clearValidators();
            formGroup.get('amount')?.updateValueAndValidity();
            formGroup.get('frequency')?.clearValidators();
            formGroup.get('frequency')?.updateValueAndValidity();
        }
    }
}
interface IDetail {
    applicantOweEstate: string;
    estateOweApplicant: string;
}

export class OptionList {
    constructor() {
        this.option = "";
        this.value = "";
    }
    option: string;
    value: string;
}