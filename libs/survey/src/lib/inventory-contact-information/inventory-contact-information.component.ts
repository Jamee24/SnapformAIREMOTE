/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-inferrable-types */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideNgxMask } from 'ngx-mask';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { IInventorySurveyModel, IMatterModel, ISurverySpouseDetailsModel, ISurveryVehicalDetailsModel, ISurveyInventoryClientDetail, ISurveyModel } from '../model/api.interface';
import { SAVE_INVENTORY_SURVERY, SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { LoaderService } from '../service/loader.service';
import { ConfirmPopUpComponent } from '../confirm-pop-up/confirm-pop-up.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { dropDownList } from '../survey-client-details/survey-client-details.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ISurveySpouseChildernModel } from '../model/api.interface';
import { TangableService } from '../service/tangable.service';
import { QuestionAttemptedService } from '../service/question-attempted.service';
import { GenericService } from '../service/generic.services';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';
import { IGNORED_QUESTION_FOR_INVENTORY, INVENTORY_QUESTION_COUNT_KEYS } from '../model/constant.config';
import { IndividualConfig, ToastrService } from 'ngx-toastr';


@Component({
    selector: 'app-inventory-contact-information',
    standalone: true,
    imports: [CommonModule, FormsModule,
        MatDatepickerModule,
        MatFormFieldModule, MatSelectModule, MatFormFieldModule,
        MatDialogModule, NgxMaterialTimepickerModule, ReactiveFormsModule],
    providers: [
        provideNgxMask(),
    ],
    templateUrl: './inventory-contact-information.component.html',
    styleUrls: ['./inventory-contact-information.component.scss'],
})
export class InventoryContactInformationComponent implements OnInit {
    isFormValid: boolean = true;
    isValueGreaterThanValue: boolean = false;
    lowestVehicleClassList: dropDownList[];
    automobilesValuesList: string[];
    selectedLowestVehicle: any
    selectedVehicleTransferredToSpouse: any
    displayMeridian: any;
    apiUrl!: string;
    tenantId!: string;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() activeStep = 0;
    @Input() isReadOnlyMode = false;
    @Input() stepTitle = '';
    @Input() surveyModal = {} as IInventorySurveyModel;
    @Input() matterModal = {} as IMatterModel;
    @Input() openingModal = {} as ISurveyModel;
    @Input() isFromLawFirm = false;
    @Input() hasDecendentAssets = false;
    @Input() hasdecedentHeirs = false;
    isDataSaved: boolean;
    caseNumber: string;
    courtName: string
    lowestVehicle: ISurveryVehicalDetailsModel[];
    lowestVehicleNonDrafted: any = [];
    dropDown: dropDownList;
    lowestValueList: string[];
    isSurvingSpouse: boolean;
    isSurvingSpouseAlive: boolean = false;
    isDeceased: boolean | undefined;
    selectedWaivers: number[];
    waiversSelectedList: string[];
    waiverClassList: dropDownList[];
    waiversList: string[];
    decedentHeir: ISurveySpouseChildernModel[];
    survingSpouse: ISurverySpouseDetailsModel[] = [];
    formControlItem: FormControl = new FormControl('');

    selectedTransferPerson: number[];
    transferPersonSelectedList: string[];
    transferPersonClassList: dropDownList[];
    transferPersonList: string[];
    onSaveWaiver: string[];
    isContactDisabled: boolean;
    focusedIndex: number | null = null;
    showCommon: boolean = false;
    showPowerToSell: boolean = false;
    showBond: boolean = false;
    showServiceInventoryHearing: boolean = false;
    showNoticeOfMedicaid: boolean = false;
    transferPersonDetailsArray: string[] = [];
    isBondDateValid: boolean = true;
    isBondAmountValid: boolean = true;
    toast!: any;

    constructor(private loader: LoaderService, private dialog: MatDialog, private currencyPipe: CurrencyPipe, private tangableService: TangableService,
        private _questionAttemptedService: QuestionAttemptedService, private _genericService: GenericService, private _dateUtils: DateUtilsService, private toastr: ToastrService) {
        this.automobilesValuesList = [];
        this.lowestValueList = [];
        this.dropDown = new dropDownList();
        this.lowestVehicle = [];
        this.lowestVehicleClassList = [];
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;

        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.isDataSaved = false;
        this.isFormValid = true;
        this.displayMeridian = "";
        this.caseNumber = "";
        this.courtName = ""
        this.isSurvingSpouse = false;
        this.isDeceased = false;
        this.selectedWaivers = [];
        this.waiversSelectedList = [];
        this.waiverClassList = [];
        this.waiversList = [];
        this.decedentHeir = [];
        this.selectedTransferPerson = [];
        this.transferPersonSelectedList = [];
        this.transferPersonClassList = [];
        this.transferPersonList = [];
        this.checkingForMatterStage();
        this.isContactDisabled = false;
        this.onSaveWaiver = [];

    }


    ngOnInit(): void {
        this.caseNumber = this.matterModal.caseNumber;
        if (this.openingModal.decedentHeir?.isMarried != undefined) {
            this.isSurvingSpouse = this.openingModal.decedentHeir?.isMarried;
        }
        if(this.openingModal && this.openingModal.decedentHeir && this.openingModal.decedentHeir.isMarried && this.openingModal.decedentHeir.spouseDetails.length > 0 && !this.openingModal.decedentHeir.spouseDetails[0].isDeceased) {
            this.isSurvingSpouseAlive = true;
            this._questionAttemptedService.countAttemptedFromWhitelist(this.surveyModal.inventoryClientDetails, INVENTORY_QUESTION_COUNT_KEYS);
        } else {
            this._questionAttemptedService.countAttemptedFromWhitelist(this.surveyModal.inventoryClientDetails, INVENTORY_QUESTION_COUNT_KEYS, IGNORED_QUESTION_FOR_INVENTORY);
        }
        this.courtName = this.matterModal.courtName;
        
        if (this.isSurvingSpouse) {

            const isDeseared = this.openingModal.decedentHeir.spouseDetails[0]?.isDeceased;
            this.isDeceased = isDeseared;
            this.decedentHeir = this.openingModal.decedentHeir.childrens;
            this.survingSpouse = this.openingModal.decedentHeir.childrens;
            const isSpoursePresent = this.decedentHeir.filter((x: ISurveySpouseChildernModel) => x.relationship == 'Surviving Spouse');
            if (isSpoursePresent.length == 0 && !isDeseared) {
                if (!this.openingModal?.decedentHeir?.spouseDetails[0]?.isDeceased) {
                    this.decedentHeir.unshift({
                        childrenName: this.openingModal.decedentHeir.spouseDetails[0]?.spouseName,
                        addressType: this.openingModal.decedentHeir.spouseDetails[0]?.addressType,
                        city: this.openingModal.decedentHeir.spouseDetails[0]?.city,
                        country: this.openingModal.decedentHeir.spouseDetails[0]?.country,
                        dateOfBirth: null,
                        isBenefiaciary: false,
                        isChildOfSpouse: false,
                        isDeceased: this.openingModal.decedentHeir.spouseDetails[0]?.isDeceased,
                        isPrimary: this.openingModal.decedentHeir.spouseDetails[0]?.isPrimary,
                        parent: undefined,
                        phoneNo: "",
                        relationship: "Surviving Spouse",
                        state: this.openingModal.decedentHeir.spouseDetails[0]?.state,
                        streetAddress1: this.openingModal.decedentHeir.spouseDetails[0]?.streetAddress1,
                        streetAddress2: this.openingModal.decedentHeir.spouseDetails[0]?.streetAddress2,
                        zipCode: this.openingModal.decedentHeir.spouseDetails[0]?.zipCode,
                        isMinor: false,
                        county: '',
                        openingSurveyWaiver: null,
                        inventorySurveyWaiver: null,
                        accountingSurveyWaiver: null,
                    })
                }
            }
        }
        else {
            this.decedentHeir = [];
            this.decedentHeir = this.openingModal.decedentHeir.childrens;
        }
           
        this.getDecentHeirListForWaivers();
        this.getDecentHeirListForTransferPerson();

        /// Migration For Question 8
        this.selectedWaivers = [];

        this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.forEach((propertyName, index) => {
            if (propertyName != undefined)
                this.selectedWaivers.push(index);
        });
        /// End Of Migration For Question 8

        this.surveyModal.inventoryClientDetails.transferPersonList.forEach((val, i) => {
            this.selectedTransferPerson.push(i);
        })
        this.currentStep();
        this.lowestVehicle = this.openingModal.decedentAssets.vehicalDetails;
        this.lowestVehicleNonDrafted = this.openingModal.decedentAssets.vehicalDetails.filter((vehicle: any) => !vehicle.isDrafted);

        this.lowestVehicle.sort((a, b) => {
            const aBlueBook = parseFloat(a.blueBook || 'Infinity');
            const bBlueBook = parseFloat(b.blueBook || 'Infinity');
            return aBlueBook - bBlueBook;
        });
        this.lowestVehicle.forEach((propertyName, index) => {
            if (propertyName.isLowestValuedVehical === true) {
                this.selectedLowestVehicle = index;
            }
        });
        this.lowestVehicle.forEach((propertyName, index) => {
            if (propertyName.isVehicleTransferredToSpouse === true) {
                this.selectedVehicleTransferredToSpouse = index;
            }
        });

        this.getLowestVehicleList();
        this.checkingForWaiverNotice();

        // Initialize transferPersonDetailsArray with existing data before resetting
        this.transferPersonDetailsArray = [];
        this.surveyModal.inventoryClientDetails.transferPersonList = [];
        if (this.surveyModal.inventoryClientDetails.doesTangiblePersonalPropertyInAmountOfAuto) {
            this.valuesForTangibleInTangibleRealValues();
        }
        if (this.surveyModal.inventoryClientDetails.doesInTangiblePersonalPropertyInAmountOfAuto) {
            this.valuesForInTangibleInTangibleRealValues();
        }
        if (this.surveyModal.inventoryClientDetails.doesRealEstatePropertyInAmountOfAuto) {
            this.valuesForRealPropertyValues();
        }

    }

    goToNextStep(): void {
        this.saveOpeningSurveyByFetch();
    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'inventory-user-interview',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1); ``
    }

    goToPrevStep2(): void {
        this.emitStepChange.emit(this.activeStep + 1); ``
    }

    onTimePickerKeyDown(event: KeyboardEvent, timePicker: any) {
        if (event.key === ' ') {
            event.preventDefault();
            timePicker.open();
        }
    }

    handleKeydown(event: KeyboardEvent, index: number) {
        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowDown':
                if (this.selectedWaivers[index + 1]) {
                    event.preventDefault();
                    const nextChip = document.querySelector(`.chipWrapper:nth-child(${index + 2})`);
                    (nextChip as HTMLElement)?.focus();
                }
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
                if (this.selectedWaivers[index - 1]) {
                    event.preventDefault();
                    const prevChip = document.querySelector(`.chipWrapper:nth-child(${index})`);
                    (prevChip as HTMLElement)?.focus();
                }
                break;
            case 'Backspace':
            case 'Delete':
                this.onWaiversRemoved(index);
                break;
        }
    }

    setFocusedIndex(index: number) {
        this.focusedIndex = index;
    }

    currentStep(): void {
        this.emitCurrectStep.emit(this.activeStep);
    }

    async saveOpeningSurveyByFetch() {
        if (this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingManual && (this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse == '' || this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse == null || this.isValueGreaterThanValue)) {

            this.isFormValid = false;
            return;
        }
        else {
            this.isFormValid = true;
        }

        // Validate amount if Manual mode is selected and amount is greater than 0
        if (this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfManual) {
            const amount = this.surveyModal.inventoryClientDetails.additionalBond;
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
        if (this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto || this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfManual) {
            const amount = this.surveyModal.inventoryClientDetails.additionalBond;
            const hasAmount = amount && amount !== "0" && amount !== "0.00" && amount.trim() !== "";
            
            if (hasAmount && (!this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList || !this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0] || !this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0].bondDate)) {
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

        // Reset bond amount and date if No Bond is selected
        if (this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault) {
            this.surveyModal.inventoryClientDetails.additionalBond = "0";
            if (this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList && this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0]) {
                this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0].bondDate = "";
                this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0].amount = "0";
            }
        }

        if (this.surveyModal.inventoryClientDetails.tangiblePersonalProperty != null && this.surveyModal.inventoryClientDetails.tangiblePersonalProperty != "") {
            this.surveyModal.inventoryClientDetails.tangiblePersonalProperty = this.surveyModal.inventoryClientDetails.tangiblePersonalProperty?.replace(",", "");
        }
        

        if (this.waiversSelectedList && this.waiversSelectedList.length > 0) {
            this.waiversSelectedList.forEach(x => {
                if (this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.indexOf(x) == -1) {
                    this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.push(x);
                }
            });
        }

        const existingWaivers = this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing ?? [];

        this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing = [
            ...new Set([
                ...existingWaivers,
                ...this.waiversSelectedList,
                ...this.onSaveWaiver,
            ]),
        ];
        // Merge transferPersonDetailsArray with selectedTransferPerson and assign to surveyModal
        const mergedTransferPersonList = [...this.transferPersonDetailsArray];
        this.transferPersonSelectedList.forEach(x => {
            if (mergedTransferPersonList.indexOf(x) == -1) {
                mergedTransferPersonList.push(x);
            }
        });
        this.surveyModal.inventoryClientDetails.transferPersonList = mergedTransferPersonList;
        const model = this.surveyModal;

        model.inventoryClientDetails.waiverOfNoticeOfHearing = this._genericService.getWaiverListNotInChildrenList(model.inventoryClientDetails.waiverOfNoticeOfHearing,this.decedentHeir);
        model.inventoryClientDetails.waiverOfNoticeOfHearing = [...this.onSaveWaiver, ...this.waiversSelectedList];
        model.inventoryClientDetails.hearingOnApplicationDate = this._dateUtils.formatDateForStorage(model.inventoryClientDetails.hearingOnApplicationDate);
        model.inventoryClientDetails.hearingOnAssetApplicationDate = this._dateUtils.formatDateForStorage(model.inventoryClientDetails.hearingOnAssetApplicationDate);


        if (model.inventoryClientDetails.applicantOffersAttachedBondList && model.inventoryClientDetails.applicantOffersAttachedBondList[0]) {
            model.inventoryClientDetails.applicantOffersAttachedBondList[0].amount = model.inventoryClientDetails.additionalBond || '';
        }

        this.loader.setLoading(true);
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
        this.isDataSaved = rsponseBody.data.updateInventorySurvey;
        if (this.isDataSaved) {
            const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                selectedRoute: 'inventory-user-interview',
                isNavigateToNext: true
            } });
            window.dispatchEvent(customEvent);
            this.saveInventorySurveyByFetch();
            setTimeout(() => {
                this.loader.setLoading(false)
            }, 2000)
            //this.emitStepChange.emit(this.activeStep + 1);
            this.confirmPopUp();
        }
    }



    async saveInventorySurveyByFetch() {
        this.openingModal.decedentAssets.vehicalDetails.forEach((vehicle: ISurveryVehicalDetailsModel) => {
            // Match by multiple properties: model, make, year, blueBook
            const match = this.lowestVehicleNonDrafted.find((v: ISurveryVehicalDetailsModel) =>
                v.model === vehicle.model &&
                v.make === vehicle.make &&
                v.year === vehicle.year &&
                v.blueBook === vehicle.blueBook &&
                v.serialNo === vehicle.serialNo &&
                v.titleNo === vehicle.titleNo
            );
            if (match) {
                vehicle.isVehicleTransferredToSpouse = match.isVehicleTransferredToSpouse;
            } else {
                vehicle.isVehicleTransferredToSpouse = false;
            }
        });


        const model = this.openingModal;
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
        this.isDataSaved = rsponseBody.data.updateInventorySurvey;
        localStorage.setItem("onSaveWaiver", "");
        this.onSaveWaiver = [];
        if (this.isDataSaved) {
            const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                selectedRoute: 'inventory-user-interview',
                isNavigateToNext: true
            } });
            window.dispatchEvent(customEvent);
            setTimeout(() => {
                this.loader.setLoading(false)
            }, 2000)
            this.confirmPopUp();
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

    onWaiversRemoved(val: any): void {
        this.waiversSelectedList.splice(val, 1);
        this.selectedWaivers.splice(val, 1);
        this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.splice(val, 1);
        this.selectedWaivers = this.selectedWaivers?.map((val) => { return val; });
        this.onSaveWaiver = this.onSaveWaiver?.map((val) => { return val; });
        this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing = this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing?.map((val) => { return val; })
    }
    getWaivers(val: any) {
        const found = this.waiverClassList.find(x => x.value === val || x.property === val);
        return found ? found.property : '';
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    waiverSelected(selectedValue?: any, index?: number, value?: number) {

        const res = this.waiversSelectedList.indexOf(selectedValue);
        if (res == -1) {
            this.waiversSelectedList.push(selectedValue);
        }
        else {
            this.waiversSelectedList.splice(res, 1);
            this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.splice(res, 1);
        }

    }
    updateWaiverElement(event: any, index: number) {
        this.onSaveWaiver[index] = event.target.value;
        localStorage.setItem("onSaveWaiver", "");
        localStorage.setItem("onSaveWaiver", JSON.stringify(this.onSaveWaiver));
    }
    removeWaiverDetails(index: number) {
        this.onSaveWaiver.splice(index, 1);
        localStorage.setItem("onSaveWaiver", "");
        localStorage.setItem("onSaveWaiver", JSON.stringify(this.onSaveWaiver));
    }
    addWaiverDetails() {
        this.onSaveWaiver.push('');
        localStorage.setItem("onSaveWaiver", "");
        localStorage.setItem("onSaveWaiver", JSON.stringify(this.onSaveWaiver));
    }
    getDecentHeirListForWaivers() {
        this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing.forEach((val, index) => {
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
            if (heir.childrenName && heir.isDeceased!=true) {
                const res = this.waiversSelectedList.indexOf(heir.childrenName);
                if (res == -1) {
                    const child = heir.childrenName != undefined ? heir.childrenName : "";
                    this.waiversList.push(child);

                    this.dropDown.property = heir.childrenName;
                    this.dropDown.value = personCount;
                    this.waiverClassList.push(this.dropDown);
                    personCount += 1;
                }
            }
        });


    }

    getTransferPerson(val: any) {
        const found = this.transferPersonClassList.find(x => x.value === val || x.property === val);
        return found ? found.property : '';
    }
    onTransferPersonRemoved(val: any): void {
        this.transferPersonSelectedList.splice(val, 1);
        this.selectedTransferPerson.splice(val, 1);
        this.selectedTransferPerson = this.selectedTransferPerson?.map((val) => { return val; })
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    transferPersonSelected(selectedValue?: any, index?: number, value?: number) {

        const res = this.transferPersonSelectedList.indexOf(selectedValue);
        if (res == -1) {
            this.transferPersonSelectedList.push(selectedValue);
        }
        else {
            this.transferPersonSelectedList.splice(res, 1);
        }
    }
    updateTransferPersonElement(event: any, index: number) {
        this.transferPersonDetailsArray[index] = event.target.value;
    }
    removeTransferPersonDetails(index: number) {
        this.transferPersonDetailsArray.splice(index, 1);
    }
    addTransferPersonDetails() {
        this.transferPersonDetailsArray.push('');
    }
    getDecentHeirListForTransferPerson() {
        this.transferPersonList = [];
        if (this.surveyModal.inventoryClientDetails.transferPersonList == null) { return; }
        this.surveyModal.inventoryClientDetails.transferPersonList.forEach((val, index) => {
            this.dropDown = new dropDownList();
            const res = this.transferPersonList.indexOf(val);
            if (res == -1) {
                this.transferPersonList.push(val);
                this.dropDown.property = val;
                this.dropDown.value = index;
                this.transferPersonClassList.push(this.dropDown);
                this.transferPersonSelectedList.push(val);
            }
        })
        let personCount = this.transferPersonClassList.length;

        this.decedentHeir.forEach((heir) => {
            this.dropDown = new dropDownList();
            if (heir.childrenName != null) {
                const res = this.transferPersonSelectedList.indexOf(heir.childrenName);
                if (res == -1) {
                    const child = heir.childrenName != undefined ? heir.childrenName : "";
                    this.transferPersonList.push(child);

                    this.dropDown.property = heir.childrenName;
                    this.dropDown.value = personCount;
                    this.transferPersonClassList.push(this.dropDown);
                    personCount += 1;
                }
            }
        });


    }

    onPropertyChange(propertyName: keyof IDetail) {
        const propertyValue = this.surveyModal.inventoryClientDetails[propertyName];

        // Remove commas from the value (if present)
        const numericValue = +propertyValue.replace(/,/g, ''); // Convert the string to a number

        // Check if the numericValue is a valid number
        if (!isNaN(numericValue)) {
            // Use currencyPipe to format the value as USD
            const formattedValue = this.currencyPipe.transform(numericValue, 'USD', '', '1.0-2', 'en-US') || '';

            // Assign the formatted value back to the property
            this.surveyModal.inventoryClientDetails[propertyName] = formattedValue;
        } else {
            //console.error(`Invalid numeric value: ${propertyValue}`);
        }
    }

    resetTransferNoPersonList(): void {
        // Clear the relevant fields in the surveyModal object
        this.surveyModal.inventoryClientDetails.inCertificateOftransferNoTxt = '';
        this.surveyModal.inventoryClientDetails.transferPersonList = [];
        this.transferPersonSelectedList = [];
        this.selectedTransferPerson = [];
        this.transferPersonDetailsArray = [];
        // You can add more fields to reset if needed
    }


    onRemovedLowestValueVehicle(val: any): void {
        const index = this.selectedLowestVehicle.indexOf(val);
        if (index !== -1) {
            // Remove the item from the selectedCountry array
            this.selectedLowestVehicle.splice(index, 1);
            this.openingModal.decedentAssets.vehicalDetails[val].isLowestValuedVehical = false;
        }
        this.selectedLowestVehicle = this.selectedLowestVehicle?.map((val: any) => { return val; })
    }

    lowestVehicleSelected(selectedValue: any) {
        this.lowestVehicle.map((s: ISurveryVehicalDetailsModel, index: number) => {
            if (selectedValue === index) {
                s.isLowestValuedVehical = true;
            } else {
                s.isLowestValuedVehical = false;
            }
        });
    }

    deselectingValuesLowestVehicle() {
        this.selectedLowestVehicle = [];
        this.openingModal.decedentAssets.vehicalDetails.forEach((propertyName) => {
            propertyName.isLowestValuedVehical = false;
        });
    }


    getLowestVehicleList() {
        this.lowestVehicle.forEach((heir, index) => {
            this.dropDown = new dropDownList();
            const child = heir.model != undefined ? heir.model : "";
            this.lowestValueList.push(child);
            this.dropDown.value = index;
            this.dropDown.manufacturer = heir.make;
            this.dropDown.year = heir.year;
            this.dropDown.model = heir.model;
            this.dropDown.blueBook = heir.blueBook;
            this.lowestVehicleClassList.push(this.dropDown);
        });
    }
    getLowestVehicle(val: number) {
        const found = this.lowestVehicleClassList.find(x => x.value === val);

        return found ? found.model + ' + ' + found.manufacturer : '';
    }
    splitValue(val: string) {
        // Assuming val is in the format "2:00 AM"
        const meridian = val.split(' ')[1]; // Extracting AM or PM
        const meridianUpperCase = meridian.charAt(0).toUpperCase(); // Extracting A or P

        // Update the ngModel value with the modified time string
        const timeWithoutMeridian = val.split(' ')[0];
        this.surveyModal.inventoryClientDetails.hearingOnAssetApplicationTime = timeWithoutMeridian + ' ' + meridian;
        // Update the display variable
        this.displayMeridian = meridianUpperCase;
    }

    validateOnlyNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false
        }
        return true
    }

    format(num: any) {
        return num.toString().replace(/^[+-]?\d+/, function (int: any) {
            return int.replace(/(\d)(?=(\d{3})+$)/g, '$1,');
        });
    }
    validateNoRoundOff(e: any) {
        if (e.target.value == '') {
            console.log('');
        }
        else {
            let unFormattedValue = e.target.value.replace(/\$/g, '');
            unFormattedValue = unFormattedValue.replace(',', '');
            unFormattedValue = unFormattedValue.replace(/,/g, '');
            const decimalFixedValue = Number.parseFloat(unFormattedValue).toFixed(2);
            const numberWithCommas = this.format(decimalFixedValue);
            e.target.value = numberWithCommas;

        }

    }

    getFormattedValue(formfield: string): string {

        const unformattedValue: string = formfield;
        const cleanedValue = unformattedValue.replace(/[^\d.-]/g, '');

        if (cleanedValue !== '' && !isNaN(+cleanedValue)) {
            const formattedValue = this.currencyPipe.transform(+cleanedValue, 'USD', 'symbol', '1.2-2', 'en-US') || '';
            return formattedValue.replace(/\$/g, '');
        }
        return '';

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

    async checkingForWaiverNotice() {

        const onSaveWaiver = localStorage.getItem("onSaveWaiver");

        if (onSaveWaiver != "" && onSaveWaiver != undefined) {
            this.onSaveWaiver = JSON.parse(onSaveWaiver);
        }
    }

    async valuesForTangibleInTangibleRealValues() {
        if (this.surveyModal.inventoryClientDetails == undefined) {
            this.surveyModal.inventoryClientDetails = new ISurveyInventoryClientDetail();
        }
        if (this.surveyModal.inventoryClientDetails.tangiblePersonalProperty == null || this.surveyModal.inventoryClientDetails.tangiblePersonalProperty == "" || this.surveyModal.inventoryClientDetails.tangiblePersonalProperty == "0.00" || this.surveyModal.inventoryClientDetails.tangiblePersonalProperty == "0") {
            const value = this.tangableService.checkForTangibleValue(this.openingModal.decedentAssets);
            if (value != undefined && value != "") {
                this.surveyModal.inventoryClientDetails.tangiblePersonalProperty = this.getFormattedValue(value.toString());
            }
            if (value == 0) {
                this.surveyModal.inventoryClientDetails.tangiblePersonalProperty = "0.00";
            }
        }
        else {
            if (this.surveyModal.inventoryClientDetails != null && this.surveyModal.inventoryClientDetails.tangiblePersonalProperty != "") {
                const value = this.tangableService.checkForTangibleValue(this.openingModal.decedentAssets);
                if (value != undefined && value != "") {
                    this.surveyModal.inventoryClientDetails.tangiblePersonalProperty = this.getFormattedValue(value.toString());
                }
                if (value == 0) {
                    this.surveyModal.inventoryClientDetails.tangiblePersonalProperty = "0.00";
                }
            }
        }
    }



    async valuesForInTangibleInTangibleRealValues() {
        if (this.surveyModal.inventoryClientDetails == undefined) {
            this.surveyModal.inventoryClientDetails = new ISurveyInventoryClientDetail();
        }
        if (this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty == null || this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty == "" || this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty == "0.00" || this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty == "0") {
            const value = this.tangableService.checkForInTangibleValue(this.openingModal.decedentAssets);
            if (value != undefined && value != "") {
                this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty = this.getFormattedValue(value.toString());
            }
            if (value == 0) {
                this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty = "0.00";
            }
        }
        else {
            if (this.surveyModal.inventoryClientDetails != null && this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty != "") {
                const value = this.tangableService.checkForInTangibleValue(this.openingModal.decedentAssets);
                if (value != undefined && value != "") {
                    this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty = this.getFormattedValue(value.toString());
                }
                if (value == 0) {
                    this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty = "0.00";
                }
            }
        }
    }

    async valuesForRealPropertyValues() {
        if (this.surveyModal.inventoryClientDetails == undefined) {
            this.surveyModal.inventoryClientDetails = new ISurveyInventoryClientDetail();
        }
        if (this.surveyModal.inventoryClientDetails.realEstate == null || this.surveyModal.inventoryClientDetails.realEstate == "" || this.surveyModal.inventoryClientDetails.realEstate == "0.00" || this.surveyModal.inventoryClientDetails.realEstate == "0") {
            const value = this.tangableService.checkForRealEstateValue(this.openingModal.decedentAssets);
            if (value != undefined && value != "") {
                this.surveyModal.inventoryClientDetails.realEstate = this.getFormattedValue(value.toString());
            }
            if (value == 0) {
                this.surveyModal.inventoryClientDetails.realEstate = "0.00";
            }
        }
        else {
            if (this.surveyModal.inventoryClientDetails != null && this.surveyModal.inventoryClientDetails.realEstate != "") {
                const value = this.tangableService.checkForRealEstateValue(this.openingModal.decedentAssets);
                if (value != undefined && value != "") {
                    this.surveyModal.inventoryClientDetails.realEstate = this.getFormattedValue(value.toString());
                }
                if (value == 0) {
                    this.surveyModal.inventoryClientDetails.realEstate = "0.00";
                }
            }
        }
    }

    onChangeRadioClick(radioSelectedValue: string) {
        if (radioSelectedValue == 'manual') {
            this.surveyModal.inventoryClientDetails.doesTangiblePersonalPropertyInAmountOfManual = true;
            this.surveyModal.inventoryClientDetails.doesTangiblePersonalPropertyInAmountOfAuto = false;
        }
        else if (radioSelectedValue == 'auto') {
            this.surveyModal.inventoryClientDetails.doesTangiblePersonalPropertyInAmountOfAuto = true;
            this.surveyModal.inventoryClientDetails.doesTangiblePersonalPropertyInAmountOfManual = false;
            this.valuesForTangibleInTangibleRealValues();
        }

    }

    onChangeRadioClickAllowance(radioSelectedValue: string) {
        if (radioSelectedValue == 'manual') {
            this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingManual = true;
            this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingAuto = false;
            this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse = "";
        }
        else if (radioSelectedValue == 'auto') {
            this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingAuto = true;
            this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse = "40,000";
            this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingManual = false;
            this.isFormValid = true;
            this.isValueGreaterThanValue = false;
            this.valuesForTangibleInTangibleRealValues();
        }

    }

    onChangeRadioClickForIntangible(radioSelectedValue: string) {
        if (radioSelectedValue == 'manual') {
            this.surveyModal.inventoryClientDetails.doesInTangiblePersonalPropertyInAmountOfManual = true;
            this.surveyModal.inventoryClientDetails.doesInTangiblePersonalPropertyInAmountOfAuto = false;
        }
        else if (radioSelectedValue == 'auto') {
            this.surveyModal.inventoryClientDetails.doesInTangiblePersonalPropertyInAmountOfAuto = true;
            this.surveyModal.inventoryClientDetails.doesInTangiblePersonalPropertyInAmountOfManual = false;
            this.valuesForInTangibleInTangibleRealValues();
        }

    }

    onChangeRadioClickForRealEstate(radioSelectedValue: string) {
        if (radioSelectedValue == 'manual') {
            this.surveyModal.inventoryClientDetails.doesRealEstatePropertyInAmountOfManual = true;
            this.surveyModal.inventoryClientDetails.doesRealEstatePropertyInAmountOfAuto = false;
        }
        else if (radioSelectedValue == 'auto') {
            this.surveyModal.inventoryClientDetails.doesRealEstatePropertyInAmountOfAuto = true;
            this.surveyModal.inventoryClientDetails.doesRealEstatePropertyInAmountOfManual = false;
            this.valuesForRealPropertyValues();
        }
    }

    onChangeRadioClickBond(radioSelectedValue: string) {
        if (!this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList) {
            this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList = [{ amount: '', bondDate: '' }];
        }

        if (radioSelectedValue == 'manual') {
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = true;
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = false;
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = false;
            this.surveyModal.inventoryClientDetails.additionalBond = "0";
            this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0].amount = "0";
        }
        else if (radioSelectedValue == 'auto') {
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = true;
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = false;
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = false;
            this.calculateBondAmount();
        }
        else if (radioSelectedValue == 'default') {
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = true;
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = false;
            this.surveyModal.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = false;
            this.isBondDateValid = true;
        }
    }

    onBondDateChange(date: any): void {
        if (!this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList || !this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0]) {
            this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList = [{ amount: this.surveyModal.inventoryClientDetails.additionalBond || "0.00", bondDate: '' }];
        }
        this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0].bondDate = this._dateUtils.formatDateForStorage(date);
        this.isBondDateValid = true;
    }

    calculateBondAmount() {
        let totalValue = 0;
        
        // Add tangible personal property
        if (this.surveyModal.inventoryClientDetails.tangiblePersonalProperty) {
            const tangible = Number(this.surveyModal.inventoryClientDetails.tangiblePersonalProperty.replace(/,/g, ""));
            totalValue += isNaN(tangible) ? 0 : tangible;
        }
        
        // Add intangible personal property
        if (this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty) {
            const intangible = Number(this.surveyModal.inventoryClientDetails.inTangiblePersonalProperty.replace(/,/g, ""));
            totalValue += isNaN(intangible) ? 0 : intangible;
        }
        
        // Add real estate
        if (this.surveyModal.inventoryClientDetails.realEstate) {
            const realEstate = Number(this.surveyModal.inventoryClientDetails.realEstate.replace(/,/g, ""));
            totalValue += isNaN(realEstate) ? 0 : realEstate;
        }
        
        // Calculate bond amount (2 times the total value)
        const bondAmount = totalValue * 2;
        this.surveyModal.inventoryClientDetails.additionalBond = this.getFormattedValue(bondAmount.toString());
        this.surveyModal.inventoryClientDetails.applicantOffersAttachedBondList[0].amount = this.surveyModal.inventoryClientDetails.additionalBond || '0.00';
    }

    checkForValueGreaterThanValue(event: any) {
        let value1 = event.target.value.replaceAll(",", "");
        value1 = value1.replaceAll(".00", "");
        if (event.target.value != null && parseInt(value1) > 40000.00) {
            this.isValueGreaterThanValue = true;
        }
        else {
            this.isValueGreaterThanValue = false;
        }
    }

    // Returns all vehicles with isVehicleTransferredToSpouse true
    get selectedTransferredVehicles() {
        return this.lowestVehicleNonDrafted.filter((v: ISurveryVehicalDetailsModel) => v.isVehicleTransferredToSpouse);
    }

    // Handles selection change in the multi-select
    onTransferredVehiclesChange(selectedVehicles: ISurveryVehicalDetailsModel[]) {
        this.lowestVehicleNonDrafted.forEach((vehicle: any) => {
            vehicle.isVehicleTransferredToSpouse = selectedVehicles.includes(vehicle);
        });
    }

    removeTransferredVehicle(vehicle: ISurveryVehicalDetailsModel) {
        vehicle.isVehicleTransferredToSpouse = false;
        // Optionally trigger change detection or update selection if needed
    }

    onTransferredToSpouseNo() {
        this.selectedVehicleTransferredToSpouse = null;
        if (this.surveyModal && this.surveyModal.inventoryClientDetails) {
            this.surveyModal.inventoryClientDetails.doesVehicleTransferedWithSpouse = false;
        }
        if (this.lowestVehicleNonDrafted && Array.isArray(this.lowestVehicleNonDrafted)) {
            this.lowestVehicleNonDrafted.forEach((vehicle: ISurveryVehicalDetailsModel) => {
                vehicle.isVehicleTransferredToSpouse = false;
            });
        }
    }

    toggleSelectAll() {
        // Get all valid values (filter out undefined)
        const allValues = this.waiverClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Check if all values are selected (ignore 'all' in selectedWaivers)
        const allSelected = allValues.every(val => this.selectedWaivers.includes(val));

        if (allSelected) {
            // Unselect all
            this.selectedWaivers = [];
            this.waiversSelectedList = [];
            this.surveyModal.inventoryClientDetails.waiverOfNoticeOfHearing = [];
        } else {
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


    isAllSelected(): boolean {
        const allValues = this.waiverClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);

        // Empty array check
        if (allValues.length === 0) return false;

        return allValues.every(val => this.selectedWaivers.includes(val));
    }

    compareSelectedItems(o1: any, o2: any): boolean {
        return o1 === o2;
    }

    getRoundedData() {
        if (this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse !== null) {
            let unFormattedValue = this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse.replace(/\$/g, '');
            unFormattedValue = unFormattedValue.replace(',', '');
            unFormattedValue = unFormattedValue.replace(/,/g, '');
            const decimalFixedValue = Number.parseFloat(unFormattedValue).toFixed(2);
            const numberWithCommas = this.format(decimalFixedValue);
            this.surveyModal.inventoryClientDetails.allowanceAmountForSurvivingSpouse = numberWithCommas;
        }
        
    }
}


export interface IDetail {
    additionalBond: string;
}



