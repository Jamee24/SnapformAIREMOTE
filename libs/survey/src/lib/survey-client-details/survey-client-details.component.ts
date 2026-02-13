/* eslint-disable @typescript-eslint/no-inferrable-types */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable prefer-const */
import { Component, EventEmitter, Input, OnInit, Output, OnChanges } from '@angular/core';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { IStepperModel, ISurverySpouseDetailsModel, ISurveryVehicalDetailsModel, ISurveyDecedentHeirModel, ISurveyModel, ISurveyOpeningClientDetail, ISurveySpouseChildernModel, WaiverOfNoticeDetail, applicantOffersAttachedBondList } from '../model/api.interface';
import { SurveyDecedentAssetsComponent } from '../survey-decedent-assets/survey-decedent-assets.component';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SurveyDecedentHeirsComponent } from '../survey-decedent-heirs/survey-decedent-heirs.component';
import { SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { LoaderService } from '../service/loader.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { TangableService } from '../service/tangable.service';
import { SearchableDropdownComponent } from '../searchable-dropdown/searchable-dropdown.component';
import { QuestionAttemptedService } from '../service/question-attempted.service';
import { SurveyClientDetailsDialogComponent } from '../survey-client-details-dialog/survey-client-details-dialog.component';
import { GenericService } from '../service/generic.services';
import { ConfirmPopUpComponent } from '../confirm-pop-up/confirm-pop-up.component';
import { IGNORED_QUESTION_FOR_OPENING, OPENING_QUESTION_COUNT_KEYS } from '../model/constant.config';
import { SurveyEventService } from '../service/survey-event.service';


@Component({
    selector: 'app-client-details-questions',
    standalone: true,
    imports: [CommonModule, FormsModule, SurveyDecedentAssetsComponent,
        SurveyDecedentHeirsComponent, MatDatepickerModule,
        MatFormFieldModule, MatSelectModule, MatFormFieldModule,
        MatDialogModule, NgxMaterialTimepickerModule, ReactiveFormsModule, SearchableDropdownComponent, SurveyClientDetailsDialogComponent

    ],
    templateUrl: './survey-client-details.component.html',
    styleUrls: ['./survey-client-details.component.scss'],
    providers: [CurrencyPipe]
})
export class SurveyClientDetailsComponent implements OnInit, OnChanges {

    bondDispensedReason: string;
    countyList: OptionList[] = [];
    maxDate: Date;
    isClickedOnce: boolean;
    toast!: any;
    isSubmitted: boolean;
    isStreetAddressValid: boolean[];
    isPhoneNumberRequired: boolean[];
    isDateOfBirthRequired: boolean[];
    isStreetAddressValidForWaiver: boolean[];
    isCityValidForWaiver: boolean[];
    isCountyValidForWaiver: boolean[];
    isCityValid: boolean[];
    isCountyValid: boolean[];
    isPhoneNumberValid: boolean[];
    isDateOfBirthValid: boolean[];
    iszipCodeValid: boolean[];
    iszipCodeValidForWaiver: boolean[];
    isNameValid: boolean[];
    isRelationShipValid: boolean[];
    isNameValidForWaiver: boolean[];
    isClickAlready: boolean;
    isBondDateValid: boolean;
    isBondAmountValid: boolean;
    topping: string;
    apiUrl!: string;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() activeStep = 0;
    @Input() stepTitle = '';
    @Input() surveyModal = {} as ISurveyModel;
    @Input() hasDecendentAssets = false;
    @Input() hasdecedentHeirs = false;
    @Input() isFromLawFirm = false;
    @Input() steps: IStepperModel[] = [];
    @Input() isReadOnlyMode = false;

    isDataSaved: boolean;
    isFormValid: boolean;
    tenantId: string;
    countries: any;
    selectedCountry: number[];
    selectedWaivers: number[];
    selectedPerson: number[];
    selectedWaiversNoitice: number[];
    personSelectedList: string[];
    waiversSelectedList: string[];
    selectedLowestVehicle: number[];
    waiverNoticeHeirList: ISurveySpouseChildernModel[];
    decedentHeir: ISurveySpouseChildernModel[];
    lowestVehicle: ISurveryVehicalDetailsModel[];
    benefitialDecedentHeir: ISurveySpouseChildernModel[];
    childrenList: string[];
    personList: string[];
    waiversList: string[];
    waiversNoticeList: string[];
    lowestValueList: string[];
    childrenClassList: dropDownList[];
    personClassList: dropDownList[];
    waiverClassList: dropDownList[];

    lowestVehicleClassList: dropDownList[];
    childrens: ISurveySpouseChildernModel[];
    waiverNoiticeList: WaiverOfNoticeDetail[];
    dropDown: dropDownList;
    meridian: string = ''
    displayMeridian: string = '';
    displayMeridian1: string = '';
    relationshipChanged = false;
    selectedWaiversNoticeClassList: dropDownList[];

    toppingsControl = new FormControl([]);

    formControlItem: FormControl = new FormControl('');
    formControlItem1: FormControl = new FormControl('');
    isPersonEntitledToAdminister: string[];
    waiverPersonList: string[];
    totalAssetsValue: string;
    spouseDetails: ISurverySpouseDetailsModel | undefined;
    showCommon: boolean = false;
    showBond: boolean = false;
    showWaivers: boolean = false;
    showNoticeOfProbate: boolean = false;
    isV2Url: boolean = false;

    constructor(private loader: LoaderService, private dialog: MatDialog, private currencyPipe: CurrencyPipe, private toastr: ToastrService,
        private tangableService: TangableService, private _questionAttemptedService: QuestionAttemptedService, private _genericService: GenericService,
        private _dateUtils: DateUtilsService, private readonly surveyEventService: SurveyEventService) {
        this.totalAssetsValue = "";
        this.bondDispensedReason = "";
        this.isPhoneNumberRequired = [];
        this.isDateOfBirthRequired = [];
        this.isClickedOnce = false;
        this.maxDate = new Date();
        this.lowestValueList = [];
        this.lowestVehicle = [];
        this.isSubmitted = false;
        this.isClickAlready = false;
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
        this.isDataSaved = false;
        this.isFormValid = true;
        this.tenantId = '';
        this.topping = "";

        this.decedentHeir = [];
        this.waiverNoticeHeirList = [];
        this.childrenList = [];
        this.personList = [];
        this.waiversList = [];
        this.benefitialDecedentHeir = [];
        this.dropDown = new dropDownList();
        this.childrens = [];
        this.personSelectedList = [];
        this.waiversSelectedList = [];
        this.childrenClassList = [];
        this.selectedWaiversNoticeClassList = [];
        this.personClassList = [];
        this.waiverClassList = [];
        this.lowestVehicleClassList = [];
        this.selectedCountry = [];
        this.selectedWaivers = [];
        this.selectedPerson = [];
        this.selectedWaiversNoitice = [];
        this.selectedLowestVehicle = [];
        this.isStreetAddressValid = [];
        this.isCityValid = [];
        this.isCountyValid = [];
        this.isPhoneNumberValid = [];
        this.isDateOfBirthValid = [];
        this.isNameValid = [];
        this.iszipCodeValid = [];
        this.isRelationShipValid = [];
        this.isPersonEntitledToAdminister = [];
        this.waiverPersonList = [];
        this.waiverNoiticeList = [];
        this.isStreetAddressValidForWaiver = [];
        this.isCityValidForWaiver = [];
        this.isCountyValidForWaiver = [];
        this.iszipCodeValidForWaiver = [];
        this.isNameValidForWaiver = [];
        this.waiversNoticeList = [];
        this.isBondDateValid = true;
        this.isBondAmountValid = true;
    }


    ngOnInit(): void {
        this.onLoadFunction();
        this.checkV2InUrl()
        // console.log("ngOnInit - this.surveyModal", this.surveyModal);
    }

    ngOnChanges(): void {
        if (this.surveyModal?.openingClientDetails) {
          
        }
    }
    checkV2InUrl(): void {
        const currentUrl = window.location.href;
        this.isV2Url = currentUrl.toLowerCase().includes('v2');
    }

    onLoadFunction() {
        this.bondDispensedReason = "";
        this.decedentHeir = [];
        this.waiverNoticeHeirList = [];
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.convertPropertiesToCurrencyFormat();
        this.checkForValueForQuestion7();
        
        if (this.surveyModal.openingClientDetails.title == null) {
            this.surveyModal.openingClientDetails.title = '';

        }

        // Initialize applicantOffersAttachedBondList if undefined or array
        if (!this.surveyModal.openingClientDetails.applicantOffersAttachedBondList || Array.isArray(this.surveyModal.openingClientDetails.applicantOffersAttachedBondList)) {
            const existingData = Array.isArray(this.surveyModal.openingClientDetails.applicantOffersAttachedBondList) && this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.length > 0 
                ? this.surveyModal.openingClientDetails.applicantOffersAttachedBondList[0] 
                : null;
            
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList = new applicantOffersAttachedBondList();
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.amount = existingData?.amount || this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt || "0.00";
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.bondDate = existingData?.bondDate || "";
        } else if (this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt) {
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.amount = this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt;
        }

        if (this.surveyModal.decedentHeir != null && this.surveyModal.decedentHeir.spouseDetails != null && this.surveyModal.decedentHeir.spouseDetails.length > 0) {
            this.spouseDetails = this.surveyModal.decedentHeir.spouseDetails[0];
        }

        if (this.surveyModal.decedentHeir != null) {


            this.decedentHeir = this.surveyModal.decedentHeir.childrens;
            this.decedentHeir = this.decedentHeir.filter((x: ISurveySpouseChildernModel) => (x.isDeceased == false || x.isDeceased == null) && x.childrenName != "");

            this.waiverNoticeHeirList = this.surveyModal.decedentHeir.childrens;
            this.waiverNoticeHeirList = this.waiverNoticeHeirList.filter((x: ISurveySpouseChildernModel) => x.isDeceased == false);

            if (this.surveyModal.decedentHeir != null && this.surveyModal.decedentHeir.spouseDetails.length > 0 && !this.surveyModal.decedentHeir.spouseDetails[0].isDeceased && this.surveyModal.decedentHeir.spouseDetails[0].spouseName != "") {
                let isSpoursePresent = this.decedentHeir.filter((x: ISurveySpouseChildernModel) => x.relationship == 'Surviving Spouse' && !this.surveyModal?.decedentHeir?.spouseDetails[0]?.isDeceased);
                if (isSpoursePresent.length == 0) {
                    this.decedentHeir.unshift({
                        childrenName: this.surveyModal.decedentHeir.spouseDetails[0]?.spouseName,
                        addressType: this.surveyModal.decedentHeir.spouseDetails[0]?.addressType,
                        city: this.surveyModal.decedentHeir.spouseDetails[0]?.city,
                        country: this.surveyModal.decedentHeir?.spouseDetails[0]?.country,
                        dateOfBirth: null,
                        isBenefiaciary: false,
                        isChildOfSpouse: false,
                        isDeceased: this.surveyModal.decedentHeir.spouseDetails[0]?.isDeceased,
                        isPrimary: this.surveyModal.decedentHeir.spouseDetails[0]?.isPrimary,
                        parent: undefined,
                        phoneNo: "",
                        relationship: "Surviving Spouse",
                        state: this.surveyModal.decedentHeir.spouseDetails[0]?.state,
                        streetAddress1: this.surveyModal.decedentHeir.spouseDetails[0]?.streetAddress1,
                        streetAddress2: this.surveyModal.decedentHeir.spouseDetails[0]?.streetAddress2,
                        zipCode: this.surveyModal.decedentHeir.spouseDetails[0]?.zipCode,
                        isMinor: false,
                        county: '',
                    })
                }
                isSpoursePresent = this.waiverNoticeHeirList.filter((x: ISurveySpouseChildernModel) => x.relationship == 'Surviving Spouse' && this.surveyModal?.decedentHeir != null && this.surveyModal?.decedentHeir?.spouseDetails.length > 0 && !this.surveyModal?.decedentHeir?.spouseDetails[0]?.isDeceased);
                if (isSpoursePresent.length == 0) {
                    this.waiverNoticeHeirList.unshift({
                        childrenName: this.surveyModal.decedentHeir.spouseDetails[0]?.spouseName,
                        addressType: this.surveyModal.decedentHeir.spouseDetails[0]?.addressType,
                        city: this.surveyModal.decedentHeir.spouseDetails[0]?.city,
                        country: this.surveyModal.decedentHeir?.spouseDetails[0]?.country,
                        dateOfBirth: null,
                        isBenefiaciary: false,
                        isChildOfSpouse: false,
                        isDeceased: this.surveyModal.decedentHeir.spouseDetails[0]?.isDeceased,
                        isPrimary: this.surveyModal.decedentHeir.spouseDetails[0]?.isPrimary,
                        parent: undefined,
                        phoneNo: "",
                        relationship: "Surviving Spouse",
                        state: this.surveyModal.decedentHeir.spouseDetails[0]?.state,
                        streetAddress1: this.surveyModal.decedentHeir.spouseDetails[0]?.streetAddress1,
                        streetAddress2: this.surveyModal.decedentHeir.spouseDetails[0]?.streetAddress2,
                        zipCode: this.surveyModal.decedentHeir.spouseDetails[0]?.zipCode,
                        isMinor: false,
                        county: '',
                        openingSurveyWaiver: null,
                        inventorySurveyWaiver: null,
                        accountingSurveyWaiver:null
                    })
                }
            }
        }
        else {
            this.surveyModal.decedentHeir = new ISurveyDecedentHeirModel();
            this.decedentHeir = this.surveyModal.decedentHeir.childrens;
            this.decedentHeir = this.decedentHeir.filter((x: ISurveySpouseChildernModel) => (x.isDeceased == false || x.isDeceased == null) && x.childrenName != "");
        }
        this.lowestVehicle = this.surveyModal.decedentAssets.vehicalDetails;

        this.countyNameDropDown();
        this.getDecentHeirList();
        this.getDecentHeirListForPerson();
        
        this.getLowestVehicleList();
        this.currentStep();
        this.getValueFromLoad();

        this.getWaiverNoticeHeirListPerson();


        this.selectedCountry = [];
        this.decedentHeir.forEach((propertyName, index) => {
            if (propertyName.childrenName != undefined && propertyName.isBenefiaciary == true)
                this.selectedCountry.push(index);
        });

        /// Migration For Question 8
        this.selectedWaiversNoitice = [];

        const waiverAlive = this._genericService.childrenAliveStringForWaiver(this.surveyModal.openingClientDetails.waiverDetails, this.decedentHeir);
        this.surveyModal.openingClientDetails.waiverDetails = waiverAlive;

        this.surveyModal.openingClientDetails.waiverDetails.forEach((propertyName, index) => {
            if (propertyName.childrenName != undefined)
                this.selectedWaiversNoitice.push(index);
        });
        /// End Of Migration For Question 8

        /// Migration For Question 10
        this.selectedPerson = [];
        //let valueSavedInHeir = this._genericService.getChildrenWithAnyWaiverValueTrue(this.decedentHeir, "isWaiverOfRightToAdminister");
        //let waiverChildreName = this._genericService.getChildNameFromList(valueSavedInHeir);
        //this._genericService.addingUniqueValuesinList(waiverChildreName, this.surveyModal.openingClientDetails.isPersonEntitledToAdminister);
        const waiverAliveForChildren = this._genericService.childrenAliveString(this.surveyModal.openingClientDetails.isPersonEntitledToAdminister, this.decedentHeir);
        this.surveyModal.openingClientDetails.isPersonEntitledToAdminister = waiverAliveForChildren;
        this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.forEach((val, i) => {
            this.selectedPerson.push(i);
        });
        /// End Of Migration For Question 10


        /// Migration For Question 11
        this.selectedWaivers = [];
        //valueSavedInHeir = this._genericService.getChildrenWithAnyWaiverValueTrue(this.decedentHeir, "isWaiverOfNoticeOfProbateWill");
        //waiverChildreName = this._genericService.getChildNameFromList(valueSavedInHeir);
        //this._genericService.addingUniqueValuesinList(waiverChildreName, this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill);
        const waiverAliveForProbate = this._genericService.childrenAliveString(this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill, this.decedentHeir);
        this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill = waiverAliveForProbate;
        this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.forEach((val, i) => {
            this.selectedWaivers.push(i);
        });
        this.getDecentHeirListForWaivers();
        /// End Of Migration For Question 11
        
        this.selectedLowestVehicle = [];
        this.surveyModal.decedentAssets.vehicalDetails.forEach((propertyName, index) => {
            if (propertyName != null) {
                if (propertyName.isLowestValuedVehical == true)
                    this.selectedLowestVehicle.push(index);
            }
        });
        this.isPersonEntitledToAdminister = [];
        this.waiverPersonList = [];

        this.checkForValue17();
        this.valuesForRealPropertyValues();
        // this._questionAttemptedService.countForOpeningUserInformation(this.surveyModal.openingClientDetails);
        const totalAssetsValue = this.getTotalAssetsValues();
        this.totalAssetsValue = this.getFormattedValue(totalAssetsValue.toString());

        if (this.surveyModal.openingClientDetails.personalPropertyAuto == true) {
            this.surveyModal.openingClientDetails.personalProperty = this.totalAssetsValue;
        }
        if (this.surveyModal.openingClientDetails.isRealPropertyAuto == true) {
            this.surveyModal.openingClientDetails.annualRealPropertyRentals = this.getFormattedValue(this._genericService.getTotalAnnualRentalIncome(this.surveyModal.decedentAssets.realEstates).toString());
        }
        this.surveyModal.openingClientDetails.willAdmissionDate = this.surveyModal.openingClientDetails.willAdmissionDate || '';
        this.surveyModal.openingClientDetails.hearingOnApplicationDate = this.surveyModal.openingClientDetails.hearingOnApplicationDate || '';
    }

    // =====================
    // Other's functions
    // =====================
    splitValue(val: string) {
        // Assuming val is in the format "2:00 AM"
        const meridian = val.split(' ')[1]; // Extracting AM or PM
        const meridianUpperCase = meridian.charAt(0).toUpperCase(); // Extracting A or P

        // Update the ngModel value with the modified time string
        const timeWithoutMeridian = val.split(' ')[0];
        this.surveyModal.openingClientDetails.hearingOnApplicationTime = timeWithoutMeridian + ' ' + meridian;
        // Update the display variable
        this.displayMeridian = meridianUpperCase;
    }
    convertPropertiesToCurrencyFormat() {
        const openingClientDetails = this.surveyModal.openingClientDetails;

        // List of properties you want to convert
        const propertiesToConvert: (keyof IDetail)[] = ['personalProperty', 'annualRealPropertyRentals',
            'subTotal', 'applicantOweEstate', 'estateOweApplicant',
            'isApplicantOffersAttachedBondTxt', 'realProperty', 'totalEstimatedEstate'];

        // Iterate over each property and convert to currency format
        propertiesToConvert.forEach(propertyName => {
            const propertyValue: any = openingClientDetails[propertyName];

            // Check if the property value is a valid number
            if (!isNaN(propertyValue)) {
                const formattedValue = this.currencyPipe.transform(propertyValue, 'USD', '', '1.0-2', 'en-US') || '';
                openingClientDetails[propertyName] = formattedValue;
            }
        });
    }
    goToNextStep(): void {
        this.saveOpeningSurveyByFetch(true);
    }
    goToPrevStep(): void {
        this.personSelectedList.forEach(x => {
            if (this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.indexOf(x) == -1) {
                this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.push(x);
            }
        });

        this.waiversSelectedList.forEach(x => {
            if (this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.indexOf(x) == -1) {
                this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.push(x);
            }
        });
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'opening-user-interview',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }
    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }
    checkForValueDisable() {
        this.childrens.forEach((x, index) => {
            if (x.childrenName == '' || x.childrenName == null || x.addressType == null || x.addressType == '' || x.city == null || x.city == '' || x.country == null || x.country == ''
                || x.streetAddress1 == null || x.streetAddress1 == '') {

                this.isSubmitted = true;
            }
            else {
                this.isSubmitted = false;
            }
        })
    }

    onBondDateChange(date: any): void {
        if (!this.surveyModal.openingClientDetails.applicantOffersAttachedBondList || (Array.isArray(this.surveyModal.openingClientDetails.applicantOffersAttachedBondList) && this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.length === 0)) {
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList = new applicantOffersAttachedBondList();
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.amount   = this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt || "0.00";
        }
        this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.bondDate = this._dateUtils.formatDateForStorage(date);
        this.isBondDateValid = true;
    }
    // =================================
    // Save Opening Survey
    // ==================================
    async saveOpeningSurveyByFetch(showModal: boolean) {
        this.deletingSpacesFromChildren();
        this.valuechange();
        this.loader.setLoading(true);
        
        // Validate amount if Manual mode is selected and amount is greater than 0
        if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual) {
            const amount = this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt;
            const numericAmount = amount ? parseFloat(amount.replace(/[^\d.-]/g, '')) : 0;
            
            // Only validate if amount is greater than 0
            if (numericAmount > 0) {
                const hasValidAmount = amount && amount !== "0" && amount !== "0.00" && amount.trim() !== "";
                
                if (!hasValidAmount) {
                    this.isBondAmountValid = false;
                    this.toast = {
                        message: 'Amount is required.',
                        title: 'Error',
                        type: "s",
                        ic: {
                            timeOut: 2500,
                            closeButton: true,
                        } as IndividualConfig,
                    };
                    this.toastr.error(this.toast.message, this.toast.title, this.toast.ic);
                    this.loader.setLoading(false);
                    return;
                } else {
                    this.isBondAmountValid = true;
                }
            } else {
                // If amount is 0 or empty, no validation required
                this.isBondAmountValid = true;
            }
        }
        
        // Validate bondDate if Auto or Manual mode is selected and amount is not empty
        if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto || this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual) {
            const amount    = this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt;
            const hasAmount = amount && amount !== "0" && amount !== "0.00" && amount.trim() !== "";
            
            if (hasAmount && (!this.surveyModal.openingClientDetails.applicantOffersAttachedBondList || !this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.bondDate)) {
                this.isBondDateValid = false;
                this.toast = {
                    message: 'Bond Date is required.',
                    title: 'Error',
                    type: "s",
                    ic: {
                        timeOut: 2500,
                        closeButton: true,
                    } as IndividualConfig,
                };
                this.toastr.error(this.toast.message, this.toast.title, this.toast.ic);
                this.loader.setLoading(false);
                return;
            } else {
                this.isBondDateValid = true;
            }
        }

        if (!this.isFormValid) {
            this.valuechange();
            this.valuechangeForWaiver();
            this.checkForValueDisable();
            this.isSubmitted = true;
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
            this.loader.setLoading(false);
            return;
        }
        this.isSubmitted = true;

        // Reset bond amount and date if No Bond is selected
        if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault) {
            this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = "0";
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.bondDate = "";
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.amount = "0";
        }


        if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual) {
            if (this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt == null || this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt == '') {
                this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = "0";
            }
        }

        this.childrens.forEach(x => {
            this.childrens?.find(x => x.city?.length != 0 && x.childrenName?.length != 0 && x.streetAddress1?.length != 0 && x.county?.length != 0 && x.city?.length != 0 && x.state?.length != 0 &&
                x.phoneNo?.length != 0 ? this.isFormValid = false : this.isFormValid = true);
        });

        this.waiverNoiticeList.forEach(x => {
            this.waiverNoiticeList?.find(x => x.city?.length != 0 && x.childrenName?.length != 0 && x.county?.length != 0 && x.city?.length != 0 && x.state?.length != 0 ? this.isFormValid = false : this.isFormValid = true);
        });

        if (this.personSelectedList && this.personSelectedList.length > 0) {
            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister = this.personSelectedList;
        }
        else {
            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister = [];
        }
        if (this.isPersonEntitledToAdminister.length > 0 && this.surveyModal.openingClientDetails != null && this.surveyModal.openingClientDetails.isPersonEntitledToAdminister != null) {
            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.push(...this.isPersonEntitledToAdminister);
        }
        if (this.surveyModal.openingClientDetails.didNotLeaveWill) {
            if (this.waiversSelectedList.length > 0 || this.waiverPersonList.length > 0) {
                this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill = [];
                this.waiversSelectedList.forEach(x => {
                    if (this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.indexOf(x) == -1) {
                        this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.push(x);
                    }
                });
                if (this.waiverPersonList.length > 0) {
                    this.waiverPersonList.forEach(x => {
                        if (this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.indexOf(x) == -1) {
                            this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.push(x);
                        }
                    });
                }
            }

            else {
                this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill = [];
            }
        }

        if (this.waiverNoiticeList.length > 0) {
            this.waiverNoiticeList.forEach(x => {
                if (this.surveyModal.openingClientDetails.waiverDetails.indexOf(x) == -1) {
                    this.surveyModal.openingClientDetails.waiverDetails.push(x);
                }
            });
        }


        if (!this.isFormValid) {
            this.valuechange();
            this.valuechangeForWaiver();
            this.isSubmitted = true;
        }
        if(this.surveyModal.openingClientDetails.willAdmissionDate) {
            this.surveyModal.openingClientDetails.willAdmissionDate = this._dateUtils.formatDateForStorage(this.surveyModal.openingClientDetails.willAdmissionDate);
        }
        if(this.surveyModal.openingClientDetails.oneOrMoreCodicilsDate) {
            this.surveyModal.openingClientDetails.oneOrMoreCodicilsDate = this._dateUtils.formatDateForStorage(this.surveyModal.openingClientDetails.oneOrMoreCodicilsDate);
        }
        if(this.surveyModal.openingClientDetails.lastWillAndTestamentDate) {
            this.surveyModal.openingClientDetails.lastWillAndTestamentDate = this._dateUtils.formatDateForStorage(this.surveyModal.openingClientDetails.lastWillAndTestamentDate);
        }
        if(this.surveyModal.openingClientDetails.hearingOnApplicationDate) {
            this.surveyModal.openingClientDetails.hearingOnApplicationDate = this._dateUtils.formatDateForStorage(this.surveyModal.openingClientDetails.hearingOnApplicationDate);
        }
        const model = this.surveyModal;

        if (!model.openingClientDetails.applicantOffersAttachedBondList) {
            model.openingClientDetails.applicantOffersAttachedBondList = new applicantOffersAttachedBondList();
        }
        model.openingClientDetails.applicantOffersAttachedBondList.amount = model.openingClientDetails.isApplicantOffersAttachedBondTxt || '';

        //model.openingClientDetails.waiverDetails = this._genericService.getFileredWaiverData(model.openingClientDetails.waiverDetails);
        //model.openingClientDetails.isPersonEntitledToAdminister = this._genericService.getWaiverListNotInChildrenList(model.openingClientDetails.isPersonEntitledToAdminister, this.surveyModal.decedentHeir.childrens);
        //model.openingClientDetails.waiversOfNoticeOfProbateOfWill = this._genericService.getWaiverListNotInChildrenList(model.openingClientDetails.waiversOfNoticeOfProbateOfWill, this.surveyModal.decedentHeir.childrens);
        this.isSubmitted = false;
        if (this.surveyModal.openingClientDetails.didNotLeaveWill) {
            model.decedentHeir.childrens = this.surveyModal.decedentHeir.childrens;
            model.decedentHeir.childrens = model.decedentHeir.childrens.map((child) => {
                return {
                    ...child,
                    dateOfBirth: this._dateUtils.formatDateForStorage(child.dateOfBirth)
                };
            });
            this.childrens.forEach((heir) => {
                model.decedentHeir.childrens.push(heir);
            });
        }
        if (this.surveyModal.openingClientDetails.isLowestValueVehicle) {
            model.decedentAssets.vehicalDetails = this.lowestVehicle;
        }
        this.SetQuestionResponses();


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
            const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                selectedRoute: 'opening-user-interview',
                isNavigateToNext: true
            } });
            window.dispatchEvent(customEvent);
            setTimeout(() => {
                this.loader.setLoading(false)
            }, 2000)
            this.emitStepChange.emit(0);
            if(showModal) {
                this.confirmPopUp();
            }
        }else{
           this.loader.setLoading(false);
            this.toastr.error(
                'An error occurred while saving the data. Please try again.',
                'Error',
                { timeOut: 2500, closeButton: true } as IndividualConfig
            );
        }
    }

    SetQuestionResponses() {
        if (this.surveyModal.openingClientDetails.personalProperty) {
            const formattedValue = this.surveyModal.openingClientDetails.personalProperty.replace(/[^\d.-]/g, '');
            this.surveyModal.openingClientDetails.personalProperty = formattedValue
        }

        if (this.surveyModal.openingClientDetails.annualRealPropertyRentals) {
            const formattedValue = this.surveyModal.openingClientDetails.annualRealPropertyRentals.replace(/[^\d.-]/g, '');
            this.surveyModal.openingClientDetails.annualRealPropertyRentals = formattedValue
        }

        if (this.surveyModal.openingClientDetails.subTotal) {
            const formattedValue = this.surveyModal.openingClientDetails.subTotal.replace(/[^\d.-]/g, '');
            this.surveyModal.openingClientDetails.subTotal = formattedValue
        }

        if (this.surveyModal.openingClientDetails.applicantOweEstate) {
            const formattedValue = this.surveyModal.openingClientDetails.applicantOweEstate.replace(/[^\d.-]/g, '');
            this.surveyModal.openingClientDetails.applicantOweEstate = formattedValue
        }

        if (this.surveyModal.openingClientDetails.estateOweApplicant) {
            const formattedValue = this.surveyModal.openingClientDetails.estateOweApplicant.replace(/[^\d.-]/g, '');
            this.surveyModal.openingClientDetails.estateOweApplicant = formattedValue
        }

        if (this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt) {
            const formattedValue = this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt.replace(/[^\d.-]/g, '');
            this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = formattedValue
        }
        if (this.surveyModal.openingClientDetails.realProperty) {
            const formattedValue = this.surveyModal.openingClientDetails.realProperty.replace(/[^\d.-]/g, '');
            this.surveyModal.openingClientDetails.realProperty = formattedValue
        }

        if (this.surveyModal.openingClientDetails.totalEstimatedEstate) {
            const formattedValue = this.surveyModal.openingClientDetails.totalEstimatedEstate.replace(/[^\d.-]/g, '');
            this.surveyModal.openingClientDetails.totalEstimatedEstate = formattedValue
        }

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

    updateElement(event: any, index: number) {
        this.isPersonEntitledToAdminister[index] = event.target.value;
    }

    addAdministerDetails() {
        this.isPersonEntitledToAdminister.push('');
    }

    removeAdminsterDetails(index: number) {
        this.isPersonEntitledToAdminister.splice(index, 1);
    }

    confirmPopUp(): void {
        const dialogRef = this.dialog.open(ConfirmPopUpComponent, {
            width: '550px',
            height: 'auto',
            data: {
                isFromLawFirm: this.isFromLawFirm // Pass isFromLawFirm to the dialog
            }

        });
        dialogRef.afterClosed().subscribe((result) => {
            if (!result) {
                window.close();
                window.self.close();
                this.emitStepChange.emit(0);
            }
        })
    }
    getDecentHeirList() {
        this.childrenClassList = [];
        this.childrenList = [];
        this.decedentHeir.forEach((heir, index) => {
            this.dropDown = new dropDownList();
            let child = heir.childrenName != undefined ? heir.childrenName : "";
            this.childrenList.push(child);


            this.dropDown.property = heir.childrenName;
            this.dropDown.value = index;
            this.dropDown.relationShip = heir.relationship;
            this.dropDown.isCharitable = heir.isCharitableTrust != null ? heir.isCharitableTrust : undefined;
            this.childrenClassList.push(this.dropDown);
        });
    }

    getDecentHeirListForPerson() {
        this.personSelectedList = [];
        this.personClassList = [];
        this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.forEach((val, index) => {
            this.dropDown = new dropDownList();
            const res = this.personList.indexOf(val);
            if (res == -1) {
                this.personList.push(val);
                this.dropDown.property = val;
                this.dropDown.value = index;
                this.personClassList.push(this.dropDown);
                this.personSelectedList.push(val);
            }
        })
        let personCount = this.personClassList.length;

        this.decedentHeir.forEach((heir) => {
            this.dropDown = new dropDownList();
            if (heir.childrenName != null) {
                const res = this.personSelectedList.indexOf(heir.childrenName);
                if (res == -1) {
                    let child = heir.childrenName != undefined ? heir.childrenName : "";
                    this.personList.push(child);

                    this.dropDown.property = heir.childrenName;
                    this.dropDown.value = personCount;
                    this.personClassList.push(this.dropDown);
                    personCount += 1;
                }
            }
        });


    }
    getDecentHeirListForWaivers() {
        this.waiversSelectedList = [];
        this.waiverClassList = [];
        if (this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill == null) {
            return;
        }
        this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.forEach((val, index) => {
            this.dropDown = new dropDownList();
            const res = this.waiversList.indexOf(val);
            if (res == -1) {
                this.waiversList.push(val);
                this.dropDown.property = val;
                this.dropDown.value = index;
                this.waiverClassList.push(this.dropDown);
                this.waiversSelectedList.push(val);
            }
        })
        let personCount = this.waiverClassList.length;

        this.decedentHeir.forEach((heir) => {
            this.dropDown = new dropDownList();
            if (heir.childrenName != null) {
                const res = this.waiversSelectedList.indexOf(heir.childrenName);
                if (res == -1) {
                    let child = heir.childrenName != undefined ? heir.childrenName : "";
                    this.waiversList.push(child);

                    this.dropDown.property = heir.childrenName;
                    this.dropDown.value = personCount;
                    this.waiverClassList.push(this.dropDown);
                    personCount += 1;
                }
            }
        });


    }

    getLowestVehicleList() {
        this.lowestVehicle.forEach((heir, index) => {
            if (heir != null) {
                this.dropDown = new dropDownList();
                let child = heir.model != undefined ? heir.model : "";
                this.lowestValueList.push(child);
                this.dropDown.value = index;
                this.dropDown.manufacturer = heir.make;
                this.dropDown.year = heir.year;
                this.dropDown.model = heir.model;
                this.lowestVehicleClassList.push(this.dropDown);
            }
        });
    }

    onPropertyChange(propertyName: keyof IDetail) {
        const propertyValue = this.surveyModal.openingClientDetails[propertyName];

        if (propertyValue != null) {
            // Remove commas from the value (if present)
            const numericValue = +propertyValue.replace(/,/g, ''); // Convert the string to a number

            // Check if the numericValue is a valid number
            if (!isNaN(numericValue)) {
                // Use currencyPipe to format the value as USD
                const formattedValue = this.currencyPipe.transform(numericValue, 'USD', '', '1.0-2', 'en-US') || '';

                // Assign the formatted value back to the property
                this.surveyModal.openingClientDetails[propertyName] = formattedValue;
            }
        }
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    beneficiarySelected(selectedValue?: string, index?: number, value?: number) {

        const selectedHeir = this.decedentHeir.filter((s: ISurveySpouseChildernModel, indexs: number) => s.childrenName == (selectedValue) && indexs == index);
        if (selectedHeir.length == 0)
            return;

        const isPresent = this.selectedCountry.filter(x => x == value);
        if (isPresent.length > 0)
            selectedHeir[0].isBenefiaciary = true;
        else
            selectedHeir[0].isBenefiaciary = false;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    personSelected(selectedValue?: any, index?: number, value?: number) {

        let selectedValue2: ISurveySpouseChildernModel[] = [];
        if (selectedValue != undefined) {
            selectedValue2 = this._genericService.getChildrenFromChildreList(this.surveyModal.decedentHeir.childrens, selectedValue)
        }

        const res = this.personSelectedList.indexOf(selectedValue);
        if (res == -1) {
            if (selectedValue.length > 0 && selectedValue2[0].openingSurveyWaiver != undefined) {
                selectedValue2[0].openingSurveyWaiver.isWaiverOfRightToAdminister = true;
            }
            this.personSelectedList.push(selectedValue);
        }
        else {
            if (selectedValue2.length > 0 && selectedValue2[0].openingSurveyWaiver != undefined) {
                selectedValue2[0].openingSurveyWaiver.isWaiverOfRightToAdminister = false;
            }
            this.personSelectedList.splice(res, 1);

        }

    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    waiverSelected(selectedValue?: any, index?: number, value?: number) {

        let selectedValue2: ISurveySpouseChildernModel[] = [];
        if (selectedValue != undefined) {
            selectedValue2 = this._genericService.getChildrenFromChildreList(this.surveyModal.decedentHeir.childrens, selectedValue)
        }

        const res = this.waiversSelectedList.indexOf(selectedValue);
        if (res == -1) {
            if (selectedValue.length > 0 && selectedValue2[0].openingSurveyWaiver != undefined) {
                selectedValue2[0].openingSurveyWaiver.isWaiverOfNoticeOfProbateWill = true;
            }
            this.waiversSelectedList.push(selectedValue);
        }
        else {
            if (selectedValue2.length > 0 && selectedValue2[0].openingSurveyWaiver != undefined) {
                selectedValue2[0].openingSurveyWaiver.isWaiverOfNoticeOfProbateWill = false;
            }
            this.waiversSelectedList.splice(res, 1);

        }

    }


    addBeneficialDetails() {


        let isEmpty = false;

        this.isSubmitted = false;
        const model = new ISurveySpouseChildernModel();
        model.country = "US";
        model.state = "OH";
        model.county = "Franklin";
        model.isBenefiaciary = true;
        model.isCharitableTrust = false;
        model.relationship = "Other Family Member";

        this.childrens.push(model);
        this.isPhoneNumberRequired.push(true);
        this.isDateOfBirthRequired.push(true);

        this.childrens?.find(x => x.city?.length != 0 && x.childrenName?.length != 0 && x.streetAddress1?.length != 0 && x.city?.length != 0 && x.state?.length != 0 ? isEmpty = false : isEmpty = true);
        if (isEmpty) {
            this.valuechange()
            return
        }
    }

    deleteChildren(index: number) {
        this.childrens.splice(index, 1);
        this.isCityValid.splice(index, 1);
        this.isCountyValid.splice(index, 1);

        this.isNameValid.splice(index, 1);
        this.isPhoneNumberValid.splice(index, 1);
        this.isStreetAddressValid.splice(index, 1);
        if (this.childrens.length == 0) {
            this.isFormValid = true;
        }

    }
    applyMask(event: any, index: number): void {
        let inputValue = event.target.value.replace(/\D/g, '');
        if (inputValue.length <= 10) {
            inputValue = inputValue.replace(/(\d{3})(\d{0,3})(\d{0,4})/, '($1)-$2-$3');
            this.childrens[index].phoneNo = inputValue;
        }
    }

    validateText(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            if (charCode == 65 || charCode == 80 || charCode == 112 || charCode == 97) {
                return true;
            }
            return false;
        }

        return false
    }

    getBeneficiaries(val: number) {
        const found = this.childrenClassList.find(x => x.value === val);
        return found ? found.property + ' | ' + found.relationShip : '';
    }

    getWaiverNotice(val: number) {
        const found = this.selectedWaiversNoticeClassList.find(x => x.value === val);
        return found ? found.property : '';
    }


    getPerson(val: any) {
        const found = this.personClassList.find(x => x.value === val || x.property === val);
        return found ? found.property : '';
    }


    getWaivers(val: any) {
        const found = this.waiverClassList.find(x => x.value === val || x.property === val);
        return found ? found.property : '';
    }

    getLowestVehicle(val: number) {
        const found = this.lowestVehicleClassList.find(x => x.value === val);
        return found ? found.model + ' + ' + found.manufacturer : '';
    }

    onRemoved(val: any): void {
        const index = this.selectedCountry.indexOf(val);
        if (index !== -1) {
            // Remove the item from the selectedCountry array
            this.selectedCountry.splice(index, 1);
            this.decedentHeir[val].isBenefiaciary = false;
        }
        this.selectedCountry = this.selectedCountry?.map((val) => { return val; })
    }
    onPersonRemoved(val: any): void {
        const childrenName = this.getPerson(val);
        if (childrenName != undefined) {
            const selectedValue = this._genericService.getChildrenFromChildreList(this.surveyModal.decedentHeir.childrens, childrenName)
            if (selectedValue.length > 0 && selectedValue[0].openingSurveyWaiver != undefined) {
                selectedValue[0].openingSurveyWaiver.isWaiverOfRightToAdminister = false;
            }
        }
        this.personSelectedList.splice(val, 1);
        this.selectedPerson.splice(val, 1);
        this.selectedPerson = this.selectedPerson?.map((val) => { return val; })
    }
    onWaiversRemoved(val: any): void {
        const childrenName = this.getWaivers(val);
        if (childrenName != undefined) {
            const selectedValue = this._genericService.getChildrenFromChildreList(this.surveyModal.decedentHeir.childrens, childrenName)
            if (selectedValue.length > 0 && selectedValue[0].openingSurveyWaiver != undefined) {
                selectedValue[0].openingSurveyWaiver.isWaiverOfNoticeOfProbateWill = false;
            }
        }

        this.waiversSelectedList.splice(val, 1);
        this.selectedWaivers.splice(val, 1);
        this.selectedWaivers = this.selectedWaivers?.map((val) => { return val; })
    }
    addWaiverDetails() {
        this.waiverPersonList.push('');
    }
    updateWaiver(event: any, index: number) {
        this.waiverPersonList[index] = event.target.value;
    }
    removeWaiverDetails(index: number) {
        this.waiverPersonList.splice(index, 1);
    }


    deletingSpacesFromChildren() {
        this.childrens.forEach((x) => {
            x.childrenName = x.childrenName?.trimStart().trimEnd();
            x.addressType = x.addressType?.trimStart().trimEnd();
            x.city = x.city?.trimStart().trimEnd();
            x.state = x.state?.trimStart().trimEnd();
            x.country = x.country?.trimStart().trimEnd();
            x.phoneNo = x.phoneNo?.trimStart().trimEnd();
            x.relationship = x.relationship?.trimStart().trimEnd();
            x.streetAddress1 = x.streetAddress1?.trimStart().trimEnd();
            x.zipCode = x.zipCode?.trimStart().trimEnd();

        })
    }

    valuechange() {

        if (!this.surveyModal.openingClientDetails.didNotLeaveWill) {
            this.isFormValid = true;
            this.isSubmitted = true;
            return;
        }
        this.isFormValid = true;
        this.childrens.forEach((x, index) => {



            if (x.childrenName == '' || x.childrenName == null) {
                this.isSubmitted = true;
                this.isNameValid[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isSubmitted = false;
                this.isNameValid[index] = true;
            }

            if (x.streetAddress1 == '' || x.streetAddress1 == null) {
                this.isSubmitted = true;
                this.isStreetAddressValid[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isSubmitted = false;
                this.isStreetAddressValid[index] = true;
            }
            if (x.city == '' || x.city == null) {
                this.isSubmitted = true;
                this.isCityValid[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isSubmitted = false;
                this.isCityValid[index] = true;
            }


            if (x.phoneNo == '' || x.phoneNo == null) {
                this.isPhoneNumberValid[index] = true;
            }
            else {
                if (x.phoneNo.length == 14) {
                    this.isSubmitted = false;
                    this.isPhoneNumberValid[index] = true;
                }
                else {

                    this.isSubmitted = true;
                    this.isPhoneNumberValid[index] = false;
                }
            }


            if (x.zipCode == '' || x.zipCode == null) {
                this.isSubmitted = true;
                this.iszipCodeValid[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isSubmitted = false;
                this.iszipCodeValid[index] = true;
            }
            if (x.county == '' || x.county == null) {
                this.isSubmitted = true;
                this.isCountyValid[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isSubmitted = false;
                this.isCountyValid[index] = true;
            }

            if (x.zipCode == '' || x.county == '' || x.streetAddress1 == '' || x.city == '' || x.state == '' || x.childrenName == '') {
                this.isFormValid = false;
            }
            else {
                this.isFormValid = true;

                if (x.phoneNo != undefined && x.phoneNo != '' && x.phoneNo.length < 14) {
                    this.isPhoneNumberValid[index] = false;
                    this.isFormValid = false;
                }
                else {
                    this.isPhoneNumberValid[index] = true;
                }

            }

        });

    }


    selectingValues() {
        if (!this.isClickAlready) {
            this.isClickAlready = true;
            this.decedentHeir.forEach((propertyName) => {
                propertyName.isBenefiaciary = false;
            });
        }
        this.surveyModal.openingClientDetails.didNotLeaveWill = true;
        this.surveyModal.openingClientDetails.isEntitledTheEntireNetProceedOfEstate = false;
        this.steps[6].questionFrom = 16;
        // this.steps[6].questionTo = this._questionAttemptedService.countForOpeningUserInformation(this.surveyModal.openingClientDetails);
        this.steps[6].questionTo = this._questionAttemptedService.countAttemptedFromWhitelist(this.surveyModal.openingClientDetails, OPENING_QUESTION_COUNT_KEYS);
        this.surveyEventService.next({
            didNotLeaveWill: this.surveyModal.openingClientDetails.didNotLeaveWill,
        });
    }
    deselectingValues() {
        this.isClickAlready = false;
        this.selectedCountry = [];
        if (this.surveyModal.decedentHeir != null) {
            this.decedentHeir.forEach((propertyName) => {
                propertyName.isBenefiaciary = false;
            });
        }
        this.surveyModal.openingClientDetails.didNotLeaveWill = false;
        this.surveyModal.openingClientDetails.isWillAdmittedToCourt = null
        this.surveyModal.openingClientDetails.isBondDispensedByWill = null;
        this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill = [];
        this.waiverPersonList = [];
        this.waiversSelectedList = [];
        this.selectedWaivers = [];
        this.surveyModal.openingClientDetails.haveWaivedNoticeOfWill = null;
        this.surveyModal.openingClientDetails.isReceivedNoticeOfAdmission = null;
        this.surveyModal.openingClientDetails.haveNotBeenNotified = null;
        this.surveyModal.openingClientDetails.haveBeenNotified = null;
        this.surveyModal.openingClientDetails.evidenceOfNotification = null;
        this.surveyModal.openingClientDetails.willAdmissionDate = null;
        this.surveyModal.openingClientDetails.hearingOnApplicationTime = null;
        this.surveyModal.openingClientDetails.hearingOnApplicationDate = null;

        this.surveyModal.openingClientDetails.applicationToProbateWill = null;
        this.surveyModal.openingClientDetails.applicationToFileWillForRecord = null;
        this.surveyModal.openingClientDetails.applicationToAdmitLostWillToProbate = null;
        this.surveyModal.openingClientDetails.lastWillAndTestament = null;
        this.surveyModal.openingClientDetails.lastWillAndTestamentDate = null;
        this.surveyModal.openingClientDetails.lastWillAndTestamentPages = null;
        this.surveyModal.openingClientDetails.oneOrMoreCodicils = null;
        this.surveyModal.openingClientDetails.oneOrMoreCodicilsDate = null;
        this.surveyModal.openingClientDetails.oneOrMoreCodicilsPages = null;
        this.surveyModal.openingClientDetails.iWillPresentTheOriginalUnalteredDocuments = null;
        this.surveyModal.openingClientDetails.documentsListedAboveAreNowPhysicallyPresent = null;
        this.surveyModal.openingClientDetails.decedentsOriginalLastWillIsLost = null;

        // this.steps[6].questionFrom = this._questionAttemptedService.totalCountForOpeningUserInformationWithValue(this.surveyModal.openingClientDetails);
        this.steps[6].questionFrom = 10;
        // this.steps[6].questionTo = this._questionAttemptedService.countForOpeningUserInformation(this.surveyModal.openingClientDetails);
        this.steps[6].questionTo = this._questionAttemptedService.countAttemptedFromWhitelist(this.surveyModal.openingClientDetails, OPENING_QUESTION_COUNT_KEYS, IGNORED_QUESTION_FOR_OPENING);
        this.surveyEventService.next({
            didNotLeaveWill: this.surveyModal.openingClientDetails.didNotLeaveWill,
        });
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    lowestVehicleSelected(selectedValue?: string, index?: number, value?: number) {
        const selectedLowestVehicle = this.lowestVehicle.filter((s: ISurveryVehicalDetailsModel, indexs: number) => s.model == (selectedValue) && indexs == index);
        if (selectedLowestVehicle.length == 0)
            return;

        const isPresent = this.selectedLowestVehicle.filter(x => x == value);
        if (isPresent.length > 0)
            selectedLowestVehicle[0].isLowestValuedVehical = true;
        else
            selectedLowestVehicle[0].isLowestValuedVehical = false;
    }
    validateOnlyNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false
        }
        return true
    }

    validateNoRoundOff(e: any, value: string | null) {
        if (e.target.value == '') {
        }
        else {
            if (value != null) {
                const unFormattedValue = e.target.value.replace(',', '');
                const decimalFixedValue = Number.parseFloat(unFormattedValue).toFixed(2);
                e.target.value = decimalFixedValue;
                value = decimalFixedValue;
                e.target.value = this.getFormattedValue(unFormattedValue);
            }
        }
    }


    getFormattedValue(formfield: string): string {

        const unformattedValue: string = formfield;
        const cleanedValue = unformattedValue.replace(/[^\d.-]/g, '')

        if (cleanedValue !== '' && !isNaN(+cleanedValue)) {
            const formattedValue = this.currencyPipe.transform(+cleanedValue, 'USD', 'symbol', '1.2-2', 'en-US') || '';
            return formattedValue.replace(/\$/g, '');
        }
        return '';

    }

    deleteValue() {
        this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = null;
    }


    getValueFromLoad() {
        if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual) {
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = true;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = false;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = false;
        }
        else if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault) {
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = true;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = false;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = false;
        }
        else if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto) {
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = true;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = false;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = false;
        }
    }


    onChangeRadioClick(radioSelectedValue: string) {
        if (!this.surveyModal.openingClientDetails.applicantOffersAttachedBondList) {
            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList = new applicantOffersAttachedBondList();
        }

        if (radioSelectedValue == 'manual') {
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = true;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = false;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = false;

            this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.amount = "0";
            this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = "0";
        }

        else if (radioSelectedValue == 'default') {
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = true;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = false;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = false;
            this.isBondDateValid = true;
        }

        else if (radioSelectedValue == 'auto') {
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = true;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = false;
            this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = false;
            this.checkForValue();
        }
    }


    onChangeRadioClickPersonalProperty(radioSelectedValue: string) {

        this.surveyModal.openingClientDetails.personalPropertyAuto = false;
        if (radioSelectedValue == 'manual') {
            this.surveyModal.openingClientDetails.personalPropertyAuto = false;
        }


        else if (radioSelectedValue == 'auto') {
            this.surveyModal.openingClientDetails.personalProperty = this.totalAssetsValue;

            this.surveyModal.openingClientDetails.personalPropertyAuto = true;
        }
    }


    onChangeRadioClickRealProperty(radioSelectedValue: string) {

        this.surveyModal.openingClientDetails.isRealPropertyAuto = false;
        if (radioSelectedValue == 'manual') {
            this.surveyModal.openingClientDetails.isRealPropertyAuto = false;
        }


        else if (radioSelectedValue == 'auto') {
            this.surveyModal.openingClientDetails.annualRealPropertyRentals = this.getFormattedValue(this._genericService.getTotalAnnualRentalIncome(this.surveyModal.decedentAssets.realEstates).toString());
            this.surveyModal.openingClientDetails.isRealPropertyAuto = true;
        }
    }

    onRelationshipChange(i: number) {
        if (this.childrens[i].relationship !== '' && this.childrens[i].relationship !== null) {
            this.isRelationShipValid[i] = true;
        } else {
            this.isRelationShipValid[i] = false;
        }
    }

    checkForValue() {
        if (this.surveyModal.openingClientDetails.realProperty != null && this.surveyModal.openingClientDetails.personalProperty != null) {
            let realProperty = Number(this.surveyModal.openingClientDetails.realProperty.replace(/,/g, ""));
            const personalProperty = Number(this.surveyModal.openingClientDetails.personalProperty.replace(/,/g, ""));
            const calculatedValue = (realProperty + personalProperty) * 2;
            if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto) {
                this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = calculatedValue.toFixed(2).toString();
                this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.amount = calculatedValue.toFixed(2).toString();
            }
        }
        else if (this.surveyModal.openingClientDetails.realProperty != null) {

            const personalProperty = Number(this.surveyModal.openingClientDetails.realProperty.replace(",", ""));
            const calculatedValue = (personalProperty) * 2;
            if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto) {
                this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = calculatedValue.toFixed(2).toString();
                this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.amount = calculatedValue.toFixed(2).toString();
            }
        }
        else if (this.surveyModal.openingClientDetails.personalProperty != null) {

            const realProperty = Number(this.surveyModal.openingClientDetails.personalProperty.replace(",", ""));
            const calculatedValue = (realProperty) * 2;
            if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto) {
                this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = calculatedValue.toFixed(2).toString();
                this.surveyModal.openingClientDetails.applicantOffersAttachedBondList.amount = calculatedValue.toFixed(2).toString();
            }
        }
    }

    onKey() {

    }
    checkForValue17() {
        let valueOfQuestion17 = "0";

        if (this.surveyModal.openingClientDetails.personalProperty != null && this.surveyModal.openingClientDetails.personalProperty != "") {
            valueOfQuestion17 = Number(this.surveyModal.openingClientDetails.personalProperty.replace(/,/g, "")).toString();
        }
        if (this.surveyModal.openingClientDetails.annualRealPropertyRentals != null && this.surveyModal.openingClientDetails.annualRealPropertyRentals != "") {
            valueOfQuestion17 = (Number(valueOfQuestion17) + Number(this.surveyModal.openingClientDetails.annualRealPropertyRentals.replace(/,/g, ""))).toString();
        }
        if (this.surveyModal.openingClientDetails.subTotal != null && this.surveyModal.openingClientDetails.subTotal != "") {
            valueOfQuestion17 = (Number(valueOfQuestion17) + Number(this.surveyModal.openingClientDetails.subTotal.replace(/,/g, ""))).toString();
        }
        if (this.surveyModal.openingClientDetails.realProperty != null && this.surveyModal.openingClientDetails.realProperty != "") {
            valueOfQuestion17 = (Number(valueOfQuestion17) + Number(this.surveyModal.openingClientDetails.realProperty.replace(/,/g, ""))).toString();
        }
        this.surveyModal.openingClientDetails.totalEstimatedEstate = this.getFormattedValue(valueOfQuestion17);
    }
    waiverNoticeSelected(selectedValue?: dropDownList, index?: number) {


        // Checking For Model For Waiver Of Notice Details Question 8
        if (selectedValue?.relationShip !== undefined) {
            const selectedValue2 = this._genericService.getHeirOfKinWaiverDetails(selectedValue, this.decedentHeir);
            if (selectedValue2 != null && selectedValue2.length > 0 && selectedValue2[0].openingSurveyWaiver != undefined) {
                if (selectedValue2[0]?.openingSurveyWaiver?.isWaiverOfNotice)
                    selectedValue2[0].openingSurveyWaiver.isWaiverOfNotice = false;
                else
                    selectedValue2[0].openingSurveyWaiver.isWaiverOfNotice = true;
            }
        }



        const selectedHeir = this.surveyModal.openingClientDetails.waiverDetails.filter((s: WaiverOfNoticeDetail, indexs: number) => s.childrenName == (selectedValue?.property));
        if (selectedHeir.length == 0 && selectedValue != undefined) {
            const model = new WaiverOfNoticeDetail();
            model.childrenName = selectedValue!.property != undefined ? selectedValue!.property : "";
            model.address = selectedValue.address;
            model.city = selectedValue.city;
            model.state = selectedValue.state;
            model.zipCode = selectedValue.zipCode;
            model.relationShip = selectedValue.relationShip;
            this.surveyModal.openingClientDetails.waiverDetails.push(model);
        }
        else {
            const index = this.surveyModal.openingClientDetails.waiverDetails.findIndex((s: WaiverOfNoticeDetail, indexs: number) => s.childrenName == (selectedValue?.property));
            if (index != -1)
                this.surveyModal.openingClientDetails.waiverDetails.splice(index, 1);
        }
    }
    addWavierNoticeDetails() {
        let isEmpty = false;
        this.isSubmitted = false;
        const model = new WaiverOfNoticeDetail();
        model.state = "OH";
        model.county = "Franklin";
        model.relationShip = "";
        this.waiverNoiticeList.push(model);
        this.waiverNoiticeList?.find(x => x.city?.length != 0 && x.childrenName?.length != 0 && x.address?.length != 0 && x.city?.length != 0 && x.state?.length != 0
            ? isEmpty = false : isEmpty = true);
        if (isEmpty) {
            this.valuechangeForWaiver()
            return
        }
    }
    valuechangeForWaiver() {

        //if (!this.surveyModal.openingClientDetails.didNotLeaveWill) {
        //    this.isFormValid = true;
        //    this.isSubmitted = true;
        //    return;
        //}
        this.isFormValid = true;
        this.isSubmitted = false;
        this.waiverNoiticeList.forEach((x, index) => {

            if (x.childrenName == '' || x.childrenName == null) {
                this.isSubmitted = true;
                this.isNameValidForWaiver[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isNameValidForWaiver[index] = true;
            }

            if (x.address == '' || x.address == null) {
                this.isSubmitted = true;
                this.isStreetAddressValidForWaiver[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isStreetAddressValid[index] = true;
            }

            if (x.city == '' || x.city == null) {
                this.isSubmitted = true;
                this.isCityValidForWaiver[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isCityValidForWaiver[index] = true;
            }

            if (x.county == '' || x.county == null) {
                this.isSubmitted = true;
                this.isCountyValidForWaiver[index] = false;
                this.isFormValid = false;
            }
            else {
                this.isCountyValidForWaiver[index] = true;
            }

            if (x.zipCode == '' || x.zipCode == null) {
                this.isSubmitted = true;
                this.iszipCodeValidForWaiver[index] = false;
                this.isFormValid = false;
            }
            else {
                this.iszipCodeValidForWaiver[index] = true;
            }

            if (x.zipCode == '' || x.county == '' || x.city == '' || x.state == '' || x.childrenName == '' || x.address == '') {
                this.isFormValid = false;
            }
            else {
                this.isFormValid = true;
            }
        });
    }
    deleteWaiver(index: number) {
        this.waiverNoiticeList.splice(index, 1);
        this.isCityValid.splice(index, 1);
        this.isCountyValid.splice(index, 1);
        this.isDateOfBirthValid.splice(index, 1);
        this.isNameValid.splice(index, 1);
        this.isPhoneNumberValid.splice(index, 1);
        this.isStreetAddressValid.splice(index, 1);
        if (this.waiverNoiticeList.length == 0) {
            this.isFormValid = true;
        }

    }
    getWaiverNoticeHeirListPerson() {
        this.waiversNoticeList = [];
        this.selectedWaiversNoticeClassList = [];


        //const valueSavedInHeir = this._genericService.getChildrenWithAnyWaiverValueTrue(this.decedentHeir, "isWaiverOfNotice");
        //const valueSavedInHeir2 = this._genericService.createModelForWaiver(valueSavedInHeir);
        //this.surveyModal.openingClientDetails.waiverDetails.push(...valueSavedInHeir2);

        const selectedWaiver = this._genericService.childrenAliveStringForWaiver(this.surveyModal.openingClientDetails.waiverDetails, this.decedentHeir);

        selectedWaiver.forEach((val, index) => {
            this.dropDown = new dropDownList();
            const res = this.waiversNoticeList.indexOf(val.childrenName);
            if (res == -1) {
                this.dropDown.property = val.childrenName;
                this.dropDown.value = index;
                this.dropDown.address = val.address;
                this.dropDown.zipCode = val.zipCode;
                this.dropDown.city = val.city;
                this.dropDown.state = val.state;
                this.dropDown.relationShip = val.relationShip;
                this.selectedWaiversNoticeClassList.push(this.dropDown);
                this.waiversNoticeList.push(val.childrenName);
            }
        })
        let personCount = this.selectedWaiversNoticeClassList.length;

        this.decedentHeir.forEach((heir) => {
            this.dropDown = new dropDownList();
            if (heir.childrenName != null) {
                const res = this.waiversNoticeList.indexOf(heir.childrenName);
                if (res == -1) {
                    let child = heir.childrenName != undefined ? heir.childrenName : "";
                    this.waiversNoticeList.push(child);

                    this.dropDown.property = heir.childrenName;
                    this.dropDown.value = personCount;
                    this.dropDown.relationShip = heir.relationship;
                    this.dropDown.address = heir.streetAddress1;
                    this.dropDown.zipCode = heir.zipCode;
                    this.dropDown.city = heir.city;
                    this.dropDown.state = heir.state;
                    this.selectedWaiversNoticeClassList.push(this.dropDown);
                    personCount += 1;
                }
            }
        });
    }
    checkForIsMinor(dateOfBirth: string): boolean {

        if (dateOfBirth == null || dateOfBirth == undefined) {
            return false;
        }

        const d = new Date(dateOfBirth)
        const timeDiff = Math.abs(Date.now() - d.getTime());
        const age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);

        if (isNaN(age)) {
            return false;
        }
        if (age > 18) {
            return false;
        }
        else {
            return true;
        }
    }

    onRemovedWaiver(val: any): void {


        const found = this.selectedWaiversNoticeClassList.find(x => x.value === val);
        if (found != null) {
            const selectedValue = this._genericService.getHeirOfKinWaiverDetails(found, this.decedentHeir);

            if (selectedValue != null && selectedValue.length > 0 && selectedValue[0].openingSurveyWaiver != undefined) {
                selectedValue[0].openingSurveyWaiver.isWaiverOfNotice = false;
            }
        }


        let index = this.selectedWaiversNoitice.indexOf(val);
        let selectevalue = new WaiverOfNoticeDetail();
        if (index !== -1) {
            selectevalue = this.surveyModal.openingClientDetails.waiverDetails[val];
            // Remove the item from the selectedCountry array
            this.selectedWaiversNoitice.splice(index, 1);
        }
        index = this.surveyModal.openingClientDetails.waiverDetails.indexOf(selectevalue);
        if (index !== -1) {
            // Remove the item from the selectedCountry array
            this.surveyModal.openingClientDetails.waiverDetails.splice(index, 1);
        }
        else {
            const found = this.selectedWaiversNoticeClassList[val];
            if (found != null) {
                const waiverDetailindex = this.surveyModal.openingClientDetails.waiverDetails.findIndex(x => x.childrenName == found?.property);
                if (waiverDetailindex != -1) {
                    this.surveyModal.openingClientDetails.waiverDetails.splice(waiverDetailindex, 1);
                }
            }

        }
        this.selectedWaiversNoitice = this.selectedWaiversNoitice?.map((val) => { return val; })
        this.surveyModal.openingClientDetails.waiverDetails = this.surveyModal.openingClientDetails.waiverDetails?.map((val) => { return val; })
    }

    async valuesForRealPropertyValues() {
        if (this.surveyModal.openingClientDetails == undefined) {
            this.surveyModal.openingClientDetails = new ISurveyOpeningClientDetail();
        }
        if (this.surveyModal.openingClientDetails.realProperty == null || this.surveyModal.openingClientDetails.realProperty == "" || this.surveyModal.openingClientDetails.realProperty == "0.00" || this.surveyModal.openingClientDetails.realProperty == "0") {
            const value = this.tangableService.checkForRealEstateValue(this.surveyModal.decedentAssets);
            if (value != undefined && value != "") {
                this.surveyModal.openingClientDetails.realProperty = this.getFormattedValue(value.toString());
            }
            if (value == 0) {
                this.surveyModal.openingClientDetails.realProperty = "0.00";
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

    onCountySelect(value: any, item: any, index: any): void {
        this.isCountyValid[index] = true;
        item.county = value;
    }
    charitableTrustClicked(event: any, children: any, index: number) {

        if (event.target.checked) {
            children.relationship = "Charitable Trust";
            this.isPhoneNumberRequired[index] = false;
            this.isDateOfBirthRequired[index] = false;
        }
        else {
            children.relationship = "Other Family Member";
            this.isPhoneNumberRequired[index] = true;
            this.isDateOfBirthRequired[index] = true;
        }
    }

    openLocationModal(item: any, index: any, action: string) {
        let width = "900px";
        if (action == "delete") {
            width = "500px";
        }
        const previousValueToCheck = JSON.parse(JSON.stringify(item));
        const dialogRef = this.dialog.open(SurveyClientDetailsDialogComponent, {
            width: width,
            data: {
                action: action,
                data: item,
                index: index,
                countyList: this.countyList,
                surveyModal: this.surveyModal,


            },
            autoFocus: false,
            disableClose: true
        });
        dialogRef.afterClosed().subscribe(result => {
            if ((result.type == 'Edit' || result.type == 'Delete') && result.status == 'Save') {


                if (result.type == 'Edit') {
                    this.decedentHeir[index] = result.data[index];
                    this.getDecentHeirList();
                    this.changeValueForEditedValue(previousValueToCheck, result.changeValue.childrenName);

                }
                else if (result.type == 'Delete') {
                    this.decedentHeir = result.data;
                    this.changeValueForDeleteValue(previousValueToCheck);
                    this.getDecentHeirList();
                }

                this.saveOpeningSurveyByFetchForBeneficiaries();


            }
        });
    }



    changeValueForDeleteValue(valueToBeCheck: any) {
        let isValuePresent = this.surveyModal.openingClientDetails.waiverDetails.filter((x: WaiverOfNoticeDetail) => x.childrenName == valueToBeCheck.property);
        if (isValuePresent.length > 0) {
            const index = this.surveyModal.openingClientDetails.waiverDetails.findIndex((x: WaiverOfNoticeDetail) => x.childrenName == valueToBeCheck.property);
            this.surveyModal.openingClientDetails.waiverDetails.splice(index, 1);
        }

        let isValuePresent2 = this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.filter((x: string) => x == valueToBeCheck.property);

        if (isValuePresent2.length > 0) {
            const index = this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.findIndex((x: string) => x == valueToBeCheck.property);
            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.splice(index, 1);
        }


        let isValuePresent3 = this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.filter((x: string) => x == valueToBeCheck.property);

        if (isValuePresent3.length > 0) {
            const index = this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.findIndex((x: string) => x == valueToBeCheck.property);
            this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.splice(index, 1);
        }


        let isValuePresent4 = this.selectedWaiversNoticeClassList.filter((x: any) => x.property == valueToBeCheck.property);

        if (isValuePresent4.length > 0) {
            let index = this.selectedWaiversNoticeClassList.findIndex((x: any) => x.property == valueToBeCheck.property);
            this.selectedWaiversNoticeClassList.splice(index, 1);

            index = this.selectedWaiversNoitice.findIndex((x: any) => x == index.toString());
            this.selectedWaiversNoitice.splice(index, 1);
        }


        let isValuePresent5 = this.personClassList.filter((x: any) => x.property == valueToBeCheck.property);

        if (isValuePresent5.length > 0) {
            let index = this.personClassList.findIndex((x: any) => x.property == valueToBeCheck.property);
            this.personClassList.splice(index, 1);

            index = this.selectedPerson.findIndex((x: any) => x == index.toString());
            this.selectedPerson.splice(index, 1);
        }

        let isValuePresent6 = this.waiverClassList.filter((x: any) => x.property == valueToBeCheck.property);

        if (isValuePresent6.length > 0) {
            let index = this.waiverClassList.findIndex((x: any) => x.property == valueToBeCheck.property);
            this.waiverClassList.splice(index, 1);

            index = this.selectedWaivers.findIndex((x: any) => x == index.toString());
            this.selectedWaivers.splice(index, 1);
        }


        let isValuePresent7 = this.childrenClassList.filter((x: any) => x.property == valueToBeCheck.property);

        if (isValuePresent7.length > 0) {
            let index = this.childrenClassList.findIndex((x: any) => x.property == valueToBeCheck.property);
            this.childrenClassList.splice(index, 1);
            index = this.selectedCountry.findIndex((x: any) => x == index.toString());
            this.selectedCountry.splice(index, 1);
        }
    }


    changeValueForEditedValue(valueToBeCheck: any, changeValueText: string) {
        let isValuePresent = this.surveyModal.openingClientDetails.waiverDetails.filter((x: WaiverOfNoticeDetail) => x.childrenName == valueToBeCheck.property);
        if (isValuePresent.length > 0) {
            const index = this.surveyModal.openingClientDetails.waiverDetails.findIndex((x: WaiverOfNoticeDetail) => x.childrenName == valueToBeCheck.property);
            this.surveyModal.openingClientDetails.waiverDetails[index].childrenName = changeValueText;
        }

        let isValuePresent2 = this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.filter((x: string) => x == valueToBeCheck.property);

        if (isValuePresent2.length > 0) {
            const index = this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.findIndex((x: string) => x == valueToBeCheck.property);
            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister[index] = changeValueText;
        }


        let isValuePresent3 = this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.filter((x: string) => x == valueToBeCheck.property);

        if (isValuePresent3.length > 0) {
            const index = this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.findIndex((x: string) => x == valueToBeCheck.property);
            this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill[index] = changeValueText;
        }


        let isValuePresent4 = this.selectedWaiversNoticeClassList.filter((x: any) => x.property == valueToBeCheck.property);

        if (isValuePresent4.length > 0) {
            const index = this.selectedWaiversNoticeClassList.findIndex((x: any) => x.property == valueToBeCheck.property);
            this.selectedWaiversNoticeClassList[index].property = changeValueText;
        }


        let isValuePresent5 = this.personClassList.filter((x: any) => x.property == valueToBeCheck.property);

        if (isValuePresent5.length > 0) {
            const index = this.personClassList.findIndex((x: any) => x.property == valueToBeCheck.property);
            this.personClassList[index].property = changeValueText;
        }

        let isValuePresent6 = this.waiverClassList.filter((x: any) => x.property == valueToBeCheck.property);

        if (isValuePresent6.length > 0) {
            const index = this.waiverClassList.findIndex((x: any) => x.property == valueToBeCheck.property);
            this.waiverClassList[index].property = changeValueText;
        }


        let isValuePresent7 = this.childrenClassList.filter((x: any) => x.property == valueToBeCheck.property);

        if (isValuePresent7.length > 0) {
            const index = this.childrenClassList.findIndex((x: any) => x.property == valueToBeCheck.property);
            this.childrenClassList[index].property = changeValueText;
        }


    }

    changeInDispensedBondModel(selectedModel: string) {
        this.surveyModal.openingClientDetails.isApplicantCompanyInOhio = false;
        this.surveyModal.openingClientDetails.isEntitledTheEntireNetProceedOfEstate = false;
        this.surveyModal.openingClientDetails.isBondDispensedByWill = false;
        switch (selectedModel) {
            case 'isApplicantCompanyInOhio':
                this.surveyModal.openingClientDetails.isApplicantCompanyInOhio = true;
                break;
            case 'isEntitledTheEntireNetProceedOfEstate':
                this.surveyModal.openingClientDetails.isEntitledTheEntireNetProceedOfEstate = true;
                break;
            case 'isBondDispensedByWill':
                this.surveyModal.openingClientDetails.isBondDispensedByWill = true;
                break;
        }
    }

    async checkForValueForQuestion7() {
        if (this.surveyModal.openingClientDetails.isEntitledTheEntireNetProceedOfEstate == true) {
            this.bondDispensedReason = "isEntitledTheEntireNetProceedOfEstate"
        }
        else if (this.surveyModal.openingClientDetails.isApplicantCompanyInOhio == true) {
            this.bondDispensedReason = "isApplicantCompanyInOhio"
        }
        else if (this.surveyModal.openingClientDetails.isBondDispensedByWill == true) {
            this.bondDispensedReason = "isBondDispensedByWill"
        }

        if (this.surveyModal.openingClientDetails.didNotLeaveWill) {
            this.surveyModal.openingClientDetails.isEntitledTheEntireNetProceedOfEstate = false;
        }
        else {
            this.surveyModal.openingClientDetails.isBondDispensedByWill = false;
        }
    }

    async saveOpeningSurveyByFetchForBeneficiaries() {

        if (!this.isFormValid) {
            this.valuechange();
            this.valuechangeForWaiver();
            this.checkForValueDisable();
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
        this.isSubmitted = true;


        if (this.surveyModal.openingClientDetails.doesApplicantOfferAttachedBondInAmountOfManual) {
            if (this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt == null || this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt == '') {
                this.surveyModal.openingClientDetails.isApplicantOffersAttachedBondTxt = "0";
            }
        }
        this.childrens.forEach(x => {
            this.childrens?.find(x => x.city?.length != 0 && x.childrenName?.length != 0 && x.streetAddress1?.length != 0 && x.county?.length != 0 && x.city?.length != 0 && x.state?.length != 0 &&
                x.phoneNo?.length != 0 ? this.isFormValid = false : this.isFormValid = true);
        });

        this.waiverNoiticeList.forEach(x => {
            this.waiverNoiticeList?.find(x => x.city?.length != 0 && x.childrenName?.length != 0 && x.county?.length != 0 && x.city?.length != 0 && x.state?.length != 0 ? this.isFormValid = false : this.isFormValid = true);
        });

        if (this.personSelectedList.length > 0) {

            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister = [];
            this.personSelectedList.forEach(x => {
                if (this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.indexOf(x) == -1) {
                    this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.push(x);
                }
            });
        }
        else {
            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister = [];
        }

        if (this.isPersonEntitledToAdminister.length > 0 && this.surveyModal.openingClientDetails != null && this.surveyModal.openingClientDetails.isPersonEntitledToAdminister != null) {
            this.surveyModal.openingClientDetails.isPersonEntitledToAdminister.push(...this.isPersonEntitledToAdminister);
        }

        if (this.waiversSelectedList.length > 0) {
            this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill = [];
            this.waiversSelectedList.forEach(x => {
                if (this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.indexOf(x) == -1) {
                    this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.push(x);
                }
            });
            if (this.waiverPersonList.length > 0) {
                this.waiverPersonList.forEach(x => {
                    if (this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.indexOf(x) == -1) {
                        this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill.push(x);
                    }
                });
            }
        }
        else {
            this.surveyModal.openingClientDetails.waiversOfNoticeOfProbateOfWill = [];
        }

        if (this.waiverNoiticeList.length > 0) {
            this.waiverNoiticeList.forEach(x => {
                if (this.surveyModal.openingClientDetails.waiverDetails.indexOf(x) == -1) {
                    this.surveyModal.openingClientDetails.waiverDetails.push(x);
                }
            });
        }



        if (!this.isFormValid) {
            this.valuechange();
            this.valuechangeForWaiver();
            this.isSubmitted = true;
        }

        const model = this.surveyModal;
        this.isSubmitted = false;
        if (this.surveyModal.openingClientDetails.didNotLeaveWill) {
            model.decedentHeir.childrens = this.decedentHeir;
            this.childrens.forEach((heir) => {
                model.decedentHeir.childrens.push(heir);
            });
        }
        if (this.surveyModal.openingClientDetails.isLowestValueVehicle) {
            model.decedentAssets.vehicalDetails = this.lowestVehicle;
        }
        this.SetQuestionResponses();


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
        this.toast = {
            message: 'Data updated successfully!',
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
        const customEvent = new CustomEvent('surveyUpdated', { detail: { 
            selectedRoute: 'opening-user-interview',
            isNavigateToNext: false
        } });
        window.dispatchEvent(customEvent);
        this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
    }

    // Toggle select all beneficiaries in the mat-select
    toggleSelectAll() {
        // Get all valid values (filter out undefined)
        const allValues = this.childrenClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Check if all values are selected (ignore 'all' in selectedCountry)
        const allSelected = allValues.every(val => this.selectedCountry.includes(val));

        if (allSelected) {
            // Unselect all
            this.selectedCountry = [];
            // Set isBeneficiary flag to false for all items
            this.decedentHeir.forEach(item => {
                if (item) {
                    item.isBenefiaciary = false;
                }
            });
        } else {
            // Select all
            this.selectedCountry = allValues;
            // Set isBeneficiary flag to true for all items
            this.decedentHeir.forEach(item => {
                if (item) {
                    item.isBenefiaciary = true;
                }
            });
        }
    }

    // Check if all options are selected (for "Select All" checkbox state)
    isAllSelected(): boolean {
        const allValues = this.childrenClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Empty array check
        if (allValues.length === 0) return false;

        return allValues.every(val => this.selectedCountry.includes(val));
    }

    // Toggle select all waivers in the mat-select
    toggleSelectAllWaivers() {
        // Get all valid values (filter out undefined)
        const allValues = this.selectedWaiversNoticeClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Check if all values are selected (ignore 'all' in selectedWaiversNoitice)
        const allSelected = allValues.every(val => this.selectedWaiversNoitice.includes(val));

        if (allSelected) {
            this._genericService.settingBooleanValueForWaiverListToFalse('isWaiverOfNotice',this.surveyModal.decedentHeir.childrens);
            // Unselect all
            this.selectedWaiversNoitice = [];
            this.surveyModal.openingClientDetails.waiverDetails = [];
        } else {
            this._genericService.settingBooleanValueForWaiverList('isWaiverOfNotice', this.surveyModal.decedentHeir.childrens);
            // Select all
            this.selectedWaiversNoitice = allValues;
            this.surveyModal.openingClientDetails.waiverDetails = [];
            this.decedentHeir.forEach(heir => {
                if (heir) {
                    const model = new WaiverOfNoticeDetail();
                    model.childrenName = heir.childrenName || '';
                    model.address = heir.streetAddress1 || '';
                    model.city = heir.city || '';
                    model.state = heir.state || '';
                    model.zipCode = heir.zipCode || '';
                    this.surveyModal.openingClientDetails.waiverDetails.push(model);
                }
            });
        }
    }

    // Check if all waivers are selected (for "Select All" checkbox state)
    isAllWaiversSelected(): boolean {
        const allValues = this.selectedWaiversNoticeClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Empty array check
        if (allValues.length === 0) return false;

        return allValues.every(val => this.selectedWaiversNoitice.includes(val));
    }

    // Toggle select all persons in the mat-select
    toggleSelectAllPersons() {
        // Get all valid values (filter out undefined)
        const allValues = this.personClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Check if all values are selected (ignore 'all' in selectedPerson)
        const allSelected = allValues.every(val => this.selectedPerson.includes(val));

        if (allSelected) {
            this._genericService.settingBooleanValueForWaiverListToFalse('isWaiverOfRightToAdminister', this.surveyModal.decedentHeir.childrens);
            // Unselect all
            this.selectedPerson = [];
            this.personSelectedList = [];
        } else {
            // Select all
            this.selectedPerson = allValues;
            // Add corresponding entries to isPersonEntitledToAdminister
            this.personSelectedList = [];
            this._genericService.settingBooleanValueForWaiverList('isWaiverOfRightToAdminister', this.surveyModal.decedentHeir.childrens);
            this.personClassList.forEach(person => {
                if (person.property) {
                    this.personSelectedList.push(person.property);
                }
            });
        }
    }

    // Check if all persons are selected (for "Select All" checkbox state)
    isAllPersonsSelected(): boolean {
        const allValues = this.personClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Empty array check
        if (allValues.length === 0) return false;

        return allValues.every(val => this.selectedPerson.includes(val));
    }

    // Toggle select all waivers items in the mat-select
    toggleSelectAllWaiverItems() {
        // Get all valid values (filter out undefined)
        const allValues = this.waiverClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Check if all values are selected (ignore 'all' in selectedWaivers)
        const allSelected = allValues.every(val => this.selectedWaivers.includes(val));

        if (allSelected) {
            this._genericService.settingBooleanValueForWaiverListToFalse('isWaiverOfNoticeOfProbateWill', this.surveyModal.decedentHeir.childrens);
            // Unselect all
            this.selectedWaivers = [];
            this.waiversSelectedList = [];
        } else {
            this._genericService.settingBooleanValueForWaiverList('isWaiverOfNoticeOfProbateWill', this.surveyModal.decedentHeir.childrens);
            // Select all
            this.selectedWaivers = allValues;
            this.waiversSelectedList = [];
            // Add corresponding entries to waiversSelectedList
            this.waiverClassList.forEach(waiver => {
                if (waiver.property) {
                    this.waiversSelectedList.push(waiver.property);
                }
            });
        }
    }

    isAllWaiverItemsSelected(): boolean {
        const allValues = this.waiverClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Empty array check
        if (allValues.length === 0) return false;

        return allValues.every(val => this.selectedWaivers.includes(val));
    }

    getTotalAssetsValues(): number {
        const assets = this.surveyModal.decedentAssets;
        if (!assets) return 0;

        // Map of asset array property names to their value field
        const assetArrays: { [key: string]: string } = {
            vehicalDetails: 'blueBook',
            bankDetails: 'bankBalance',
            uncashedCheckDetails: 'amount',
            ownBusinessDetails: 'value',
            investmentDetails: 'currentValue',
            lifeInsurancePolicies: 'benefitValue',
            valuablePersonalProperties: 'propertyValue',
            expectedMoneyDetails: 'expectedAmount'
            // Add more if your model has more asset arrays
        };

        let total = 0;

        for (const [arrayProp, valueField] of Object.entries(assetArrays)) {
            const items = Array.isArray((assets as any)[arrayProp]) ? (assets as any)[arrayProp] : [];
            if (arrayProp === AssetsEnum.InvestmentDetails) {
                total += items
                    .filter((item: any) => item && item.isDrafted === false && item.savedFrom === "OpeningSurvey")
                    .reduce((sum: number, item: any) => {
                        const shares = Number(item.numberOfStocks) || 0;
                        const price = Number(item.currentValue) || 0;
                        return sum + (price);
                    }, 0);
            } else {
                total += items
                    .filter((item: any) => item && item.isDrafted === false && item.savedFrom === "OpeningSurvey")
                    .reduce((sum: number, item: any) => {
                        const rawValue = item[valueField];
                        const numValue = typeof rawValue === 'string'
                            ? Number(rawValue.replace(/[^\d.-]/g, ''))
                            : Number(rawValue);
                        return sum + (isNaN(numValue) ? 0 : numValue);
                    }, 0);
            }
        }



        return total;
    }



    compareSelectedItems(o1: any, o2: any): boolean {
        return o1 === o2;
    }

    changeProbateWill(selectedModel: string) {
        if(selectedModel === 'applicationToProbateWill') {
            this.surveyModal.openingClientDetails.applicationToProbateWill = true;
            this.surveyModal.openingClientDetails.applicationToFileWillForRecord = false;
            this.surveyModal.openingClientDetails.applicationToAdmitLostWillToProbate = false;
        } else if(selectedModel === 'applicationToFileWillForRecord') {
            this.surveyModal.openingClientDetails.applicationToProbateWill = false;
            this.surveyModal.openingClientDetails.applicationToFileWillForRecord = true;
            this.surveyModal.openingClientDetails.applicationToAdmitLostWillToProbate = false;
        } else {
            this.surveyModal.openingClientDetails.applicationToProbateWill = false;
            this.surveyModal.openingClientDetails.applicationToFileWillForRecord = false;
            this.surveyModal.openingClientDetails.applicationToAdmitLostWillToProbate = true;
        }
    }

    onLastWillTestamentChange(event: any): void {
        if (!event.target.checked) {
            this.surveyModal.openingClientDetails.lastWillAndTestamentDate = null;
            this.surveyModal.openingClientDetails.lastWillAndTestamentPages = null;
        }
    }

    onOneOrMoreCodicilsChange(event: any): void {
        if (!event.target.checked) {
            this.surveyModal.openingClientDetails.oneOrMoreCodicilsDate = null;
            this.surveyModal.openingClientDetails.oneOrMoreCodicilsPages = null;
        }
    }

    

}
interface IDetail {
    personalProperty: string;
    annualRealPropertyRentals: string
    subTotal: string
    applicantOweEstate: string
    estateOweApplicant: string
    isApplicantOffersAttachedBondTxt: string
    realProperty: string
    totalEstimatedEstate: string
}

export class dropDownList {
    constructor() {
        this.property = "";
        this.value = 0;
        this.relationShip = "";
        this.model = "";
        this.manufacturer = "";
        this.make = "";
        this.year = "";
        this.isCharitable = false;
        this.blueBook = "";
    }
    property?: string;
    value?: number;
    relationShip?: string;
    model?: string;
    manufacturer?: string;
    make?: string;
    year?: string;
    address?: string;
    zipCode?: string;
    state?: string;
    city?: string;
    isCharitable?: boolean;
    blueBook?: string
}

export enum AssetsEnum {
    InvestmentDetails = 'investmentDetails',
    // Add other fields as needed
}
export class OptionList {
    constructor() {
        this.option = "";
        this.value = "";
    }
    option: string;
    value: string;
}


