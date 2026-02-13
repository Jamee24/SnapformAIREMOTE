import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { FileUploadComponent } from "../file-upload/file-upload.component";
import { ASUserInterview, AccountPreviouslyFilled, AccountingSurvey, IMatterModel, IStepperModel, ISurveyModel, ISurveySpouseChildernModel, NoticeOfHearingOnAccountData, ReimbursementForCost } from '../model/api.interface';
import { SAVE_ACCOUTNING_SURVERY } from '../graphQL/mutation';
import { LoaderService } from '../service/loader.service';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { ConfirmPopUpComponent } from '../confirm-pop-up/confirm-pop-up.component';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { dropDownList } from '../survey-client-details/survey-client-details.component';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Get_ACCOUNTING } from '../graphQL/queries';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { QuestionAttemptedService } from '../service/question-attempted.service';
import { GenericService } from '../service/generic.services';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';
import { ACCOUNTING_QUESTION_COUNT_KEYS } from '../model/constant.config';


@Component({
    selector: 'app-accounting-user-details',
    standalone: true,
    templateUrl: './accounting-user-details.component.html',
    styleUrls: ['./accounting-user-details.component.scss'],
    imports: [CommonModule, ReactiveFormsModule, FormsModule, MatDatepickerModule, MatNativeDateModule, FileUploadComponent,
        MatSelectModule, MatFormFieldModule, MatDatepickerModule, NgxMaterialTimepickerModule],
    providers: [CurrencyPipe]
})
export class AccountingUserDetailsComponent implements OnInit {
    beneficiaryShareDetailList!: FormArray;
    isDataSaved: boolean;
    attorneyFeesTotal: number = 0;
    fiduciaryFeesTotal: number = 0;
    totalCostsAndExpenses: number = 0;
    isSubmitted: boolean;
    isFormValid: boolean;
    userInterviewForm!: FormGroup;
    apiUrl: string;
    tenantId: string;
    @Input() activeStep = 0;
    @Input() surveyTypeId = '';
    @Input() isReadOnlyMode = false;
    @Input() surveyModal = {} as AccountingSurvey;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() matterModal = {} as ISurveyModel;
    @Input() hasDecendentAssets = false;
    @Input() hasdecedentHeirs = false;
    @Input() steps: IStepperModel[] = [];
    @Input() mModal = {} as IMatterModel;

    selectedCountry: string[];
    decedentHeir: ISurveySpouseChildernModel[];
    personClassList: dropDownList[];
    toast: any;

    caseNumber: string;
    courtName: string;

    beneficiaryList: string[];
    beneficiaryListDuplicate: string[];
    @Input() isFromLawFirm = false;
    isFormCorrectlyFilled: boolean;
    isFormCorrectlyFilledStatus: boolean[];

    selectedWaiverPerson: number[];
    waiverPersonSelectedList: string[];
    waiverPersonClassList: dropDownList[];
    waiverPersonList: string[];
    waierDropDown: dropDownList;
    waiverPersonTextBoxList: string[];

    selectedLegateePerson: number[];
    legateePersonClassList: dropDownList[];
    legateePersonSelectedList: string[];
    legateePersonList: string[];
    legateeDropDown: dropDownList;
    legateePersonTextBoxList: string[];

    selectedNoticePerson: number[];
    noticePersonClassList: dropDownList[];
    noticePersonSelectedList: string[];
    noticePersonList: string[];
    noticeDropDown: dropDownList;
    noticePersonTextBoxList: string[];
    noticeOfHearingOnTime: string;
    noticeOfHearingOnDate: string;
    isLieuAccount: boolean;

    selectedBeneficiaries: string[] = [];
    beneficiarySelectedList: string[] = [];
    totalReceipts: number = 0;
    totalDisbursements: number = 0;

    selectedReimbursement: any = [];
    reimbursementList: any[] = [];
    showExtensionOfAdministration: boolean = false;
    showCertificateOfTermination: boolean = false;
    showAccounts: boolean = false;
    showFees: boolean = false;
    showWaiver: boolean = false;
    
    // Track when cost fields should be cleared due to auto mode selection
    shouldClearCostFields: boolean = false;

    constructor(
        private $fb: FormBuilder,
        private currencyPipe: CurrencyPipe,
        private loader: LoaderService,
        private toastr: ToastrService,
        private dialog: MatDialog,
        private _questionAttempted: QuestionAttemptedService,
        private _genericService: GenericService,
        private _dateUtils: DateUtilsService
    ) {
        this.apiUrl = "";
        this.tenantId = "";
        this.isSubmitted = false;
        this.isFormValid = false;
        this.isDataSaved = false;
        this.selectedCountry = [];
        this.decedentHeir = [];
        this.personClassList = [];
        this.beneficiaryList = [];
        this.isFormCorrectlyFilled = true;
        this.isFormCorrectlyFilledStatus = [];
        this.beneficiaryListDuplicate = [];

        this.selectedWaiverPerson = [];
        this.waiverPersonSelectedList = [];
        this.selectedLegateePerson = [];
        this.legateePersonSelectedList = [];
        this.waiverPersonClassList = [];
        this.legateePersonClassList = [];
        this.waiverPersonList = [];
        this.waierDropDown = new dropDownList();
        this.waiverPersonTextBoxList = [];
        this.legateePersonList = [];
        this.legateeDropDown = new dropDownList();
        this.legateePersonTextBoxList = [];

        this.selectedNoticePerson = [];
        this.noticePersonClassList = [];
        this.noticePersonSelectedList = [];
        this.noticePersonList = [];
        this.noticeDropDown = new dropDownList();
        this.noticePersonTextBoxList = []
        this.noticeOfHearingOnTime = ""
        this.noticeOfHearingOnDate = ""

        this.caseNumber = "";
        this.courtName = "";
        this.isLieuAccount = false;
        this.shouldClearCostFields = false;
    }



    ngOnInit() {
        this.totalReceipts = this.calculateTotalReceipts(this.surveyModal?.receipts, [
            ['incomeList', 'incomeAmount'],
            ['notSoldPersonalProperties', 'amount'],
            ['notSoldRealProperties', 'amount'],
            ['receiptData', 'receiptAmount'],
            ['soldPersonalProperties', 'amount'],
            ['soldRealProperties', 'amount'],
        ])
        this.totalDisbursements = this.calculateTotalReceipts(this.surveyModal?.disbursements, [
            ['attorneyFees', 'amount'],
            ['costsAndExpenses', 'amount'],
            ['debtsAndClaims', 'amount'],
            ['fiduciaryFees', 'amount'],
            ['ohioFederalEstateTaxes', 'amount'],
            ['otherDisbursements', 'amount'],
            ['otherDistributionToBeneficiaries', 'amount'],
            ['personalPropertyDistributes', 'amount'],
            ['realPropertyTransferreds', 'amount'],
        ])
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;
        this.reimbursementList = this.surveyModal.userInterview?.reimbursementForCosts
        const costsAndExpenses = this.surveyModal?.disbursements?.costsAndExpenses.map(item => {
            return {
                amount: item.amount,
                disbursementName: item.description,
                toDate: item.date,
                fromDate: item.date
            };
        });
        const uniqueCostsAndExpenses = costsAndExpenses?.filter(costItem => {
            return !this.reimbursementList.some(reimbItem => {
                // Normalize amounts by removing commas for comparison
                const normalizedReimbAmount = reimbItem.amount?.toString().replace(/,/g, '') || '';
                const normalizedCostAmount = costItem.amount?.toString().replace(/,/g, '') || '';
                
                return reimbItem.disbursementName === costItem.disbursementName &&
                       normalizedReimbAmount === normalizedCostAmount;
            });
        }) || [];
        
        this.reimbursementList = this.reimbursementList ? this.reimbursementList.concat(uniqueCostsAndExpenses) : uniqueCostsAndExpenses;
        
        const courtName = localStorage.getItem("courtName");
        this.courtName = courtName!;

        if (this.matterModal.decedentHeir && Array.isArray(this.matterModal.decedentHeir.childrens)) {
            this.matterModal.decedentHeir.childrens = this.matterModal.decedentHeir.childrens.filter(
                child => !!child.childrenName && child.childrenName.trim() !== ''
            );
        }

        if (this.matterModal.decedentHeir && Array.isArray(this.matterModal.decedentHeir.spouseDetails)) {
            this.matterModal.decedentHeir.spouseDetails = this.matterModal.decedentHeir.spouseDetails.filter(
                child => !!child.spouseName && child.spouseName.trim() !== ''
            );
        }

        this.decedentHeir = this.matterModal.decedentHeir?.childrens || [];
        if (
            this.surveyModal &&
            this.surveyModal.disbursements &&
            Array.isArray(this.surveyModal.disbursements.attorneyFees)
        ) {
            this.attorneyFeesTotal = this.surveyModal.disbursements.attorneyFees.reduce((sum, item) => {
                let amt = item.amount;
                if (typeof amt === 'string') {
                    amt = amt.replace(/,/g, '').trim();
                }
                const num = parseFloat(amt) || 0;
                return sum + num;
            }, 0);
        }

        // Calculate fiduciary fees total
        if (
            this.surveyModal &&
            this.surveyModal.disbursements &&
            Array.isArray(this.surveyModal.disbursements.fiduciaryFees)
        ) {
            this.fiduciaryFeesTotal = this.surveyModal.disbursements.fiduciaryFees.reduce((sum, item) => {
                let amt = item.amount;
                if (typeof amt === 'string') {
                    amt = amt.replace(/,/g, '').trim();
                }
                const num = parseFloat(amt) || 0;
                return sum + num;
            }, 0);
        }

        // Calculate total costs and expenses
        if (
            this.surveyModal &&
            this.surveyModal.userInterview &&
            Array.isArray(this.surveyModal.userInterview.reimbursementForCosts)
        ) {
            this.totalCostsAndExpenses = this.surveyModal.userInterview.reimbursementForCosts.reduce((sum, item) => {
                let amt = item.amount;
                if (typeof amt === 'string') {
                    amt = amt.replace(/,/g, '').trim();
                }
                const num = parseFloat(amt) || 0;
                return sum + num;
            }, 0);
        }
        this.createUserInterviewForm();
        this.handleNoneOfTheAboveChange();

        // Calculate attorney fees total

        if (this.surveyModal.userInterview == null) {
            this.surveyModal.userInterview = new ASUserInterview();
            this.surveyModal.userInterview.isAccountProviouslyFilled = undefined;
            this.surveyModal.userInterview.hasBeginingBalance = undefined;
            this.surveyModal.userInterview.isRemainingBalanceInFiduciaryHandAuto = undefined;
            this.surveyModal.userInterview.anyReimbursementForCost = undefined;
            this.surveyModal.userInterview.anyBeneficiaryNameWhoseUnkonwAddress = undefined;
            this.surveyModal.userInterview.hasReviewAllClaimByTrustee = undefined;
            this.surveyModal.userInterview.fiduciaryHasReviewedTheDocketOfCase = undefined;
        }


        if (this.matterModal.openingClientDetails.didNotLeaveWill && this.matterModal.decedentHeir.childrens != null) {

            this.matterModal.decedentHeir.childrens.forEach((propertyName) => {
                if (propertyName.childrenName !== undefined) {
                    if (!propertyName.isDeceased) {
                        this.selectedCountry.push(propertyName.childrenName);
                    }
                }
            });
        }
        else {
            if (this.matterModal.decedentHeir !== null && this.matterModal.decedentHeir.childrens != null) {

                const isSpoursePresent = this.matterModal.decedentHeir.childrens.filter((x: ISurveySpouseChildernModel) => x.relationship == 'Surviving Spouse' && !this.matterModal?.decedentHeir?.spouseDetails[0]?.isDeceased);

                if (isSpoursePresent.length == 0 && this.matterModal.decedentHeir != null && this.matterModal.decedentHeir.spouseDetails.length > 0 && this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName != undefined && !this.matterModal?.decedentHeir?.spouseDetails[0]?.isDeceased) {
                    this.selectedCountry.push(this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName)
                }
                this.matterModal.decedentHeir.childrens.forEach((propertyName) => {
                    if (propertyName.childrenName !== undefined && !propertyName.isDeceased) {
                        this.selectedCountry.push(propertyName.childrenName);
                    }
                });
            }
        }

        this.checkForLieuOfAccount();
    }

    calculateTotalReceipts(receiptsObj: any, arrayKeyPairs: [string, string][]) {
        let sum = 0;
        for (const [arrName, key] of arrayKeyPairs) {
            const arr = receiptsObj?.[arrName];
            if (Array.isArray(arr)) {
                for (const item of arr) {
                    let val = item[key];
                    if (typeof val === 'string') {
                        val = val.replace(/,/g, '').trim();
                    }
                    const num = parseFloat(val) || 0;
                    sum += num;
                }
            }
        }
        return sum;
    }

    setManualRemainingBalance() {
        this.userInterviewForm.get('isRemainingBalanceInFiduciaryHandAuto')?.setValue(false);
        this.userInterviewForm.get('remainingBalanceInFiduciaryHand')?.setValue(null);
        this.userInterviewForm.controls["remainingBalanceInFiduciaryHand"].addValidators(Validators.required)
        this.userInterviewForm.controls["remainingBalanceInFiduciaryHand"].updateValueAndValidity();
    }

    // Set Auto: set isRemainingBalanceInFiduciaryHandAuto to true and remainingBalanceInFiduciaryHand to auto-calculated value
    setAutoRemainingBalance() {
        this.userInterviewForm.get('isRemainingBalanceInFiduciaryHandAuto')?.setValue(true);
        const autoValue = this.totalReceipts - this.totalDisbursements;
        autoValue === 0 ? this.userInterviewForm.get('remainingBalanceInFiduciaryHand')?.setValue('0.00') : this.userInterviewForm.get('remainingBalanceInFiduciaryHand')?.setValue(autoValue);
    }

    createUserInterviewForm() {
        this.userInterviewForm = this.$fb.group({
            isAccountProviouslyFilled: [false],
            accountPreviouslyFilleds: this.$fb.array([]),
            hasBeginingBalance: [false],
            beginingBalance: ['0'],
            isRemainingBalanceInFiduciaryHandAuto: [this.surveyModal?.userInterview?.isRemainingBalanceInFiduciaryHandAuto],
            remainingBalanceInFiduciaryHand: [this.surveyModal?.userInterview?.isRemainingBalanceInFiduciaryHandAuto === true ? (this.totalReceipts - this.totalDisbursements) === 0 ? '0.00' : (this.totalReceipts - this.totalDisbursements) : this.surveyModal?.userInterview?.remainingBalanceInFiduciaryHand],
            anyBeneficiaryNameWhoseUnkonwAddress: [false],
            beneficiaryNameWhoseUnkonwAddress: this.$fb.array([]),
            hasReviewAllClaimByTrustee: [false],
            beneficiaryListOfSpecificBequest: [''],
            beneficiaryListOfSpecificBequestPerson: [[]],
            reimbursementForCosts: this.$fb.array([]),
            fiduciaryAccountPeriods: this.$fb.group({
                accountTypes: [''],
                accountServedFrom: [''],
                accountServedTo: [''],
            }),
            noticeOfHearingOnAccountData: this.$fb.group({
                noticeOfHearingOnTime: [''],
                noticeOfHearingOnDate: [''],
                noticeOfHearingOnAccountList: this.$fb.array([]),
            }),
            anyReimbursementForCost: [this.surveyModal?.userInterview?.anyReimbursementForCost || false],
            waiverPersonList: this.$fb.array([]),
            legateesDeviseesHeirs: this.$fb.array([]),

            haveCertificateOfTerminationAttorneyFee: [false],
            waivedByCounselOfRecordForAttorney: [false],
            paidToCounselOfRecordForAttorney: [false],
            paidToCounselOfRecordAmountForAttorney: [''],
            haveCertificateOfTerminationFiduciaryFee: [false],
            waivedByCounselOfRecordForFiduciary: [false],
            paidToCounselOfRecordForFiduciary: [false],
            paidToCounselOfRecordAmountForFiduciary: [''],
            extendEstateAdministrationSixMonth: [false],
            extendEstateAdministrationSixMonthText: [''],
            noticeToExtendAdministrationBeyondSixMonths: [false],
            commencedProceedingContesting: [false],
            filedElectionAgainstWill: [false],
            executorIsParty: [false],
            estateIsInsolvent: [false],
            noneOfTheAbove: [false],
            thatNoPersonalProperty: [false],
            thatIhaveAssets: [false],
            reasonForEstateStillPending: [''],
            isAttorney: [false],
            isGuradian: [false],
            isTrustee: [false],
            isFiduciary: [false],
            fiduciaryFee: [''],
            fiduciaryCost: [''],
            isBeneficiaryShare: [false],
            beneficiaryShareDetailList: this.$fb.array([]),
            feesApplicationDetailList: this.$fb.array([]),
            magistrateOrderMode: [this.surveyModal?.userInterview?.isMagistrateOrderManual === true ? 'manual' : this.surveyModal?.userInterview?.isMagistrateOrderAuto === true ? 'auto' : null],
            isMagistrateOrderAuto: [(this.surveyModal?.userInterview?.isMagistrateOrderAuto === true || this.surveyModal?.userInterview?.isMagistrateOrderAuto === false) ? this.surveyModal.userInterview.isMagistrateOrderAuto : true],
            isMagistrateOrderManual: [(this.surveyModal?.userInterview?.isMagistrateOrderManual === true || this.surveyModal?.userInterview?.isMagistrateOrderManual === false) ? this.surveyModal.userInterview.isMagistrateOrderManual : false],
            magistrateOrderDetailList: this.$fb.array(this.createMagistrateOrderDetailList()),
        });

        // Check if magistrateOrderMode is 'auto' or isMagistrateOrderAuto is true on initialization
        const magistrateOrderMode = this.userInterviewForm.get('magistrateOrderMode')?.value;
        const isMagistrateOrderAuto = this.userInterviewForm.get('isMagistrateOrderAuto')?.value;
        
        if (magistrateOrderMode === 'auto' || isMagistrateOrderAuto === true) {
            const magistrateOrderDetailList = this.userInterviewForm.get('magistrateOrderDetailList') as FormArray;
            magistrateOrderDetailList.clear();
        }

        // Check if anyReimbursementForCost is false on initialization
        const anyReimbursementForCost = this.surveyModal?.userInterview?.anyReimbursementForCost;
        if (anyReimbursementForCost === false) {
            const reimbursementFormArray = this.userInterviewForm.get('reimbursementForCosts') as FormArray;
            reimbursementFormArray.clear();
            this.selectedReimbursement = [];
            this.totalCostsAndExpenses = 0;
            if (this.surveyModal && this.surveyModal.userInterview) {
                this.surveyModal.userInterview.reimbursementForCosts = [];
            }
        }

        // Apply validateNoRoundOff to remainingBalanceInFiduciaryHand on initialization
        const rbControl = this.userInterviewForm.get('remainingBalanceInFiduciaryHand');
        if (rbControl && rbControl.value !== null && rbControl.value !== undefined && rbControl.value !== '') {
            // Simulate the event object expected by validateNoRoundOff
            const event = { target: { value: rbControl.value } };
            this.validateNoRoundOff(event, 0, 'amount', 'uncashedCheckDetails');
            // Update the control value with the formatted value
            rbControl.setValue(event.target.value);
        }

        // Populate beneficiaryShareDetailList with living children
        this.beneficiaryShareDetailList = this.userInterviewForm.get('beneficiaryShareDetailList') as FormArray;

        const surveyList = this.surveyModal?.userInterview?.beneficiaryShareDetailList;
        const isBeneficiaryShare = this.surveyModal?.userInterview?.isBeneficiaryShare === true;
        const shareValidators = isBeneficiaryShare ? [Validators.required, Validators.min(0), Validators.max(100)] : [];
        const children = (this.matterModal && this.matterModal.decedentHeir && Array.isArray(this.matterModal.decedentHeir.childrens))
            ? this.matterModal.decedentHeir.childrens.filter(child => child.isDeceased !== true && child.childrenName)
            : [];

        if (!surveyList || !Array.isArray(surveyList) || surveyList.length === 0) {
            children.forEach(child => {
                this.beneficiaryShareDetailList.push(this.$fb.group({
                    beneficiaryName: [child.childrenName],
                    sharePercentage: ['', shareValidators]
                }));
            });
        } else {
            const surveyMap = new Map();
            surveyList.forEach(item => {
                if (item.beneficiaryName) {
                    surveyMap.set(item.beneficiaryName, item);
                }
            });

            children.forEach(child => {
                const item = surveyMap.get(child.childrenName);
                if (item) {
                    this.beneficiaryShareDetailList.push(this.$fb.group({
                        beneficiaryName: [item.beneficiaryName],
                        sharePercentage: [item.sharePercentage ?? '', shareValidators]
                    }));
                } else {
                    this.beneficiaryShareDetailList.push(this.$fb.group({
                        beneficiaryName: [child.childrenName],
                        sharePercentage: ['', shareValidators]
                    }));
                }
            });
        }

        this.populatePreviouslyFilled();
        this.populatePreviouslyFilledDetails();

        this.populateAddressUnKnown();
        this.populatePreviouslyFilledDetails();

        this.populateBeginningBalance();

        this.populateReimbursementFilledDetails();

        // this.populateReimbursementPreviouslyFilled();
        // this.populatePreviouslyReimbursementFilledDetails();

        this.checkForNull();

        this.getDecentHeirListForWaiverPerson();
        this.getDecentHeirListForLegateePerson();

        this.getDecentHeirListForNoticePerson();


        this.setDecedentForWaiverPerson();
        this.setDecedentForLegateePerson();
        this.setDecedentForNoticePerson();
    }

    compareNoticeOfHearingPersons(p1: any, p2: any): boolean {
        if (p1 && p2) {
            return p1.amount === p2.amount;
        }
        return false;
    }

    allowOnlyNumbers(event: KeyboardEvent) {
        const key = event.key;
        const input = event.target as HTMLInputElement;
        const value = input.value;

        // Allow numbers, Tab, Arrow keys
        if (/^\d$/.test(key) || key === 'Tab' || key === 'ArrowLeft' || key === 'ArrowRight') {
            // If already has a decimal, restrict to 2 digits after decimal
            if (value.includes('.')) {
                const decimalIndex = value.indexOf('.');
                const decimals = value.substring(decimalIndex + 1);
                // If cursor is after decimal and already 2 decimals, block further input
                if (input.selectionStart !== null && input.selectionEnd !== null &&
                    input.selectionStart > decimalIndex && decimals.length >= 2 && input.selectionStart === input.selectionEnd) {
                    event.preventDefault();
                    return;
                }
            }
            return;
        }
        // Allow Backspace always
        if (key === 'Backspace') {
            return;
        }
        // Allow only one decimal point
        if (key === '.') {
            if (value.includes('.')) {
                event.preventDefault();
            }
            return;
        }
        // Block all other keys
        event.preventDefault();
    }

    setDecedentForLegateePerson() {

        if (this.surveyModal.userInterview.legateesDeviseesHeirs == null) {
            this.surveyModal.userInterview.legateesDeviseesHeirs = [];
        }

        if (this.surveyModal?.userInterview?.legateesDeviseesHeirs != undefined) {
            const waiverAlive = this._genericService.childrenAliveString(this.surveyModal?.userInterview?.legateesDeviseesHeirs, this.decedentHeir);
            this.surveyModal.userInterview.legateesDeviseesHeirs = waiverAlive;
        }

        if (this.surveyModal.userInterview.legateesDeviseesHeirs != undefined) {
            this.surveyModal.userInterview.legateesDeviseesHeirs.forEach((val, i) => {
                this.selectedLegateePerson.push(i);
            })
        }
    }

    setDecedentForNoticePerson() {
        if (this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList == null) {
            this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList = [];
        }
        if (this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList != undefined) {
            if (this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnDate != null)
                this.noticeOfHearingOnDate = this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnDate;

            if (this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnTime != null)
                this.noticeOfHearingOnTime = this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnTime;

            this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList.forEach((val, i) => {
                this.selectedNoticePerson.push(i);
            })
        }
    }
    setDecedentForWaiverPerson() {
        this.selectedWaiverPerson = [];

        if (this.surveyModal?.userInterview?.waiverPersonList != undefined) {
            const waiverAlive = this._genericService.childrenAliveString(this.surveyModal?.userInterview?.waiverPersonList, this.decedentHeir);
            this.surveyModal.userInterview.waiverPersonList = waiverAlive;
        }

        if (this.surveyModal.userInterview.waiverPersonList == null) {
            this.surveyModal.userInterview.waiverPersonList = [];
        }
        if (this.surveyModal.userInterview.waiverPersonList != undefined) {
            this.surveyModal.userInterview.waiverPersonList.forEach((val, i) => {
                this.selectedWaiverPerson.push(i);
            })
        }
    }

    getDecentHeirListForWaiverPerson() {
        this.waiverPersonList = [];


        if (this.surveyModal?.userInterview?.waiverPersonList != undefined) {
            const waiverAlive = this._genericService.childrenAliveString(this.surveyModal?.userInterview?.waiverPersonList, this.decedentHeir);
            this.surveyModal.userInterview.waiverPersonList = waiverAlive;
        }

        if (this.surveyModal.userInterview.waiverPersonList != undefined) {
            this.surveyModal.userInterview.waiverPersonList.forEach((val, index) => {
                this.waierDropDown = new dropDownList();
                const res = this.waiverPersonList.indexOf(val);
                if (res == -1) {
                    this.waiverPersonList.push(val);
                    this.waierDropDown.property = val;
                    this.waierDropDown.value = index;
                    this.waiverPersonClassList.push(this.waierDropDown);
                    this.waiverPersonSelectedList.push(val);
                }
            })
        }

        let personCount = this.waiverPersonClassList.length;
        if (this.matterModal.decedentHeir !== null && this.matterModal.decedentHeir.childrens !== null) {
            this.matterModal.decedentHeir.childrens.forEach((heir) => {
                if (heir.isDeceased === false || heir.isDeceased===null) {

                    this.waierDropDown = new dropDownList();
                    if (this.matterModal?.decedentHeir?.spouseDetails.length > 0 && this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName != undefined && !this.matterModal?.decedentHeir?.spouseDetails[0]?.isDeceased) {
                        const isSpoursePresent = this.waiverPersonList.filter((x: string) => x == this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName);

                        if (isSpoursePresent.length == 0 && this.waiverPersonList.indexOf(this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName) == -1) {
                            this.waierDropDown = new dropDownList();
                            this.waiverPersonList.push(this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName);
                            this.waierDropDown.property = this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName;
                            this.waierDropDown.value = personCount;
                            this.waiverPersonClassList.push(this.waierDropDown);
                            personCount += 1;
                        }
                    }
                    if (heir.childrenName != null) {
                        const res = this.waiverPersonSelectedList.indexOf(heir.childrenName);
                        if (res == -1) {
                            const child = heir.childrenName != undefined ? heir.childrenName : "";
                            this.waierDropDown = new dropDownList();
                            this.waierDropDown.property = heir.childrenName;
                            this.waierDropDown.value = personCount;
                            const isSpoursePresent = this.waiverPersonClassList.filter((x: dropDownList) => x.property == heir.childrenName);

                            if (isSpoursePresent.length == 0) {
                                this.waiverPersonList.push(child);
                                this.waiverPersonClassList.push(this.waierDropDown);
                            }

                            personCount += 1;
                        }
                    }
                }
            });
        }
    }



    populateAddressUnKnown() {
        this.userInterviewForm.setControl('beneficiaryNameWhoseUnkonwAddress', this.$fb.array(this.surveyModal.userInterview.beneficiaryNameWhoseUnkonwAddress));
    }

    populateBeginningBalance() {
        if (this.surveyModal.userInterview.beneficiaryListOfSpecificBequestPerson == null) {
            this.surveyModal.userInterview.beneficiaryListOfSpecificBequestPerson = [];
        }
        
        // Filter out deceased beneficiaries from beneficiaryListOfSpecificBequestPerson
        const livingBeneficiaries = this.surveyModal.userInterview.beneficiaryListOfSpecificBequestPerson.filter(beneficiaryName => {
            const heir = this.decedentHeir.find(h => h.childrenName === beneficiaryName);
            return heir ? !heir.isDeceased : true; // Keep if not found in decedentHeir or if not deceased
        });
        
        // Update the original array to remove deceased beneficiaries
        this.surveyModal.userInterview.beneficiaryListOfSpecificBequestPerson = livingBeneficiaries;
        this.selectedBeneficiaries = livingBeneficiaries;
        console.log("Living Beneficiaries:", this.selectedBeneficiaries);
        
        this.userInterviewForm.controls["beneficiaryListOfSpecificBequestPerson"].patchValue(this.selectedBeneficiaries);

        this.userInterviewForm.controls["isRemainingBalanceInFiduciaryHandAuto"].patchValue(this.surveyModal.userInterview.isRemainingBalanceInFiduciaryHandAuto);
        this.userInterviewForm.controls["hasBeginingBalance"].patchValue(this.surveyModal.userInterview.hasBeginingBalance);
        this.userInterviewForm.controls["beginingBalance"].patchValue(this.surveyModal.userInterview.beginingBalance);
        this.userInterviewForm.controls["hasReviewAllClaimByTrustee"].patchValue(this.surveyModal.userInterview.hasReviewAllClaimByTrustee);

        this.userInterviewForm.controls["anyBeneficiaryNameWhoseUnkonwAddress"].patchValue(this.surveyModal.userInterview.anyBeneficiaryNameWhoseUnkonwAddress);
        this.userInterviewForm.controls["anyReimbursementForCost"].patchValue(this.surveyModal.userInterview.anyReimbursementForCost);

        this.userInterviewForm.controls["haveCertificateOfTerminationAttorneyFee"].patchValue(this.surveyModal.userInterview.haveCertificateOfTerminationAttorneyFee);
        this.userInterviewForm.controls["isBeneficiaryShare"].patchValue(this.surveyModal.userInterview.isBeneficiaryShare);
        this.userInterviewForm.controls["waivedByCounselOfRecordForAttorney"].patchValue(this.surveyModal.userInterview.waivedByCounselOfRecordForAttorney);
        this.userInterviewForm.controls["paidToCounselOfRecordForAttorney"].patchValue(this.surveyModal.userInterview.paidToCounselOfRecordForAttorney);
        if (this.surveyModal.userInterview.paidToCounselOfRecordForAttorney == false || this.surveyModal.userInterview.paidToCounselOfRecordForAttorney == null) {
            this.userInterviewForm.controls["paidToCounselOfRecordAmountForAttorney"].patchValue(null);
            this.userInterviewForm.controls["paidToCounselOfRecordAmountForAttorney"].disable();
        }
        else {
            this.userInterviewForm.controls["paidToCounselOfRecordAmountForAttorney"].patchValue(this.surveyModal.userInterview.paidToCounselOfRecordAmountForAttorney);
        }

        this.userInterviewForm.controls["haveCertificateOfTerminationFiduciaryFee"].patchValue(this.surveyModal.userInterview.haveCertificateOfTerminationFiduciaryFee);
        this.userInterviewForm.controls["waivedByCounselOfRecordForFiduciary"].patchValue(this.surveyModal.userInterview.waivedByCounselOfRecordForFiduciary);
        this.userInterviewForm.controls["paidToCounselOfRecordForFiduciary"].patchValue(this.surveyModal.userInterview.paidToCounselOfRecordForFiduciary);

        this.userInterviewForm.controls["extendEstateAdministrationSixMonth"].patchValue(this.surveyModal.userInterview.extendEstateAdministrationSixMonth);
        this.userInterviewForm.controls["extendEstateAdministrationSixMonthText"].patchValue(this.surveyModal.userInterview.extendEstateAdministrationSixMonthText);
        this.userInterviewForm.controls["noticeToExtendAdministrationBeyondSixMonths"].patchValue(this.surveyModal.userInterview.noticeToExtendAdministrationBeyondSixMonths);
        this.userInterviewForm.controls["commencedProceedingContesting"].patchValue(this.surveyModal.userInterview.commencedProceedingContesting);
        this.userInterviewForm.controls["filedElectionAgainstWill"].patchValue(this.surveyModal.userInterview.filedElectionAgainstWill);
        this.userInterviewForm.controls["executorIsParty"].patchValue(this.surveyModal.userInterview.executorIsParty);
        this.userInterviewForm.controls["estateIsInsolvent"].patchValue(this.surveyModal.userInterview.estateIsInsolvent);
        this.userInterviewForm.controls["noneOfTheAbove"].patchValue(this.surveyModal.userInterview.noneOfTheAbove);
        this.userInterviewForm.controls["thatNoPersonalProperty"].patchValue(this.surveyModal.userInterview.thatNoPersonalProperty);
        this.userInterviewForm.controls["thatIhaveAssets"].patchValue(this.surveyModal.userInterview.thatIhaveAssets);
        this.userInterviewForm.controls["reasonForEstateStillPending"].patchValue(this.surveyModal.userInterview.reasonForEstateStillPending);

        this.userInterviewForm.controls["isAttorney"].patchValue(this.surveyModal.userInterview.isAttorney);
        this.userInterviewForm.controls["isGuradian"].patchValue(this.surveyModal.userInterview.isGuradian);
        this.userInterviewForm.controls["isFiduciary"].patchValue(this.surveyModal.userInterview.isFiduciary);
        this.userInterviewForm.controls["isTrustee"].patchValue(this.surveyModal.userInterview.isTrustee);
        this.userInterviewForm.controls["fiduciaryFee"].patchValue(this.surveyModal.userInterview.fiduciaryFee);
        this.userInterviewForm.controls["fiduciaryCost"].patchValue(this.surveyModal.userInterview.fiduciaryCost);

        if (this.surveyModal.userInterview.paidToCounselOfRecordForFiduciary == false || this.surveyModal.userInterview.paidToCounselOfRecordForFiduciary == null) {
            this.userInterviewForm.controls["paidToCounselOfRecordAmountForFiduciary"].patchValue(null);
            this.userInterviewForm.controls["paidToCounselOfRecordAmountForFiduciary"].disable();
        }
        else {
            this.userInterviewForm.controls["paidToCounselOfRecordAmountForFiduciary"].patchValue(this.surveyModal.userInterview.paidToCounselOfRecordAmountForFiduciary);
        }

        if (this.surveyModal.userInterview.fiduciaryAccountPeriods !== undefined && 
            this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedFrom != null && 
            this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedFrom != "") {
            
            // Parse date fields to ensure timezone independence
            const parsedFiduciaryAccountPeriods = {
                ...this.surveyModal.userInterview.fiduciaryAccountPeriods,
                accountServedFrom: this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedFrom,
                accountServedTo: this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedTo
            };
            
            this.userInterviewForm.controls["fiduciaryAccountPeriods"].patchValue(parsedFiduciaryAccountPeriods);
        }
        this.beneficiaryList = this.surveyModal.userInterview.beneficiaryNameWhoseUnkonwAddress;
        if (this.surveyModal.userInterview.isRemainingBalanceInFiduciaryHandAuto === false) {
            this.userInterviewForm.controls["remainingBalanceInFiduciaryHand"].addValidators(Validators.required);
        }
        if (this.surveyModal.userInterview.beginingBalance != '' && this.surveyModal.userInterview.beginingBalance != null) {
            this.userInterviewForm.controls["beginingBalance"].addValidators(Validators.required);
        }
    }

    populatePreviouslyFilled() {
        if (this.surveyModal.userInterview != undefined && this.surveyModal.userInterview.accountPreviouslyFilleds != undefined) {
            this.surveyModal.userInterview.accountPreviouslyFilleds.map(Vehicle => this.createPreviouslyFilledFormGroup(Vehicle));
            const formArray = this.userInterviewForm.get('accountPreviouslyFilleds') as FormArray;
            this.userInterviewForm.setControl('accountPreviouslyFilleds', formArray);
        }
    }
    private createPreviouslyFilledFormGroup(income: AccountPreviouslyFilled): FormGroup {

        income.attorneyFee = income.attorneyFee?.replace(/[^\d.-]/g, '');
        income.fiduciaryFee = income.fiduciaryFee?.replace(/[^\d.-]/g, '');

        return this.$fb.group({
            attorneyFee: [this.currencyPipe.transform(income.attorneyFee, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            fiduciaryFee: [this.currencyPipe.transform(income.fiduciaryFee, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            filledDate: [income.filledDate, [Validators.required]],
            filledFrom: [income.filledFrom],
            filledTo: [income.filledTo],
        });
    }


    // private populatePreviouslyReimbursementFilledDetails() {
    //     this.userInterviewForm.controls['anyReimbursementForCost'].setValue(this.surveyModal.userInterview.anyReimbursementForCost)

    //     const previouslyFilledDetailsArray = this.surveyModal.userInterview.reimbursementForCosts.map(income => this.$fb.group({
    //         amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
    //         fromDate: [income.fromDate, [Validators.required]],
    //         toDate: [income.toDate, [Validators.required]],
    //     }));
    //     this.userInterviewForm.setControl('reimbursementForCosts', this.$fb.array(previouslyFilledDetailsArray));

    // }

    private populatePreviouslyFilledDetails() {
        if (this.surveyModal.userInterview != undefined) {
            this.userInterviewForm.controls['isAccountProviouslyFilled'].setValue(this.surveyModal.userInterview.isAccountProviouslyFilled)
        }
        else {
            this.surveyModal.userInterview = new ASUserInterview();
        }
        const previouslyFilledDetailsArray = this.surveyModal.userInterview.accountPreviouslyFilleds.map(income => this.$fb.group({
            attorneyFee: [this.currencyPipe.transform(income.attorneyFee, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            fiduciaryFee: [this.currencyPipe.transform(income.fiduciaryFee, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            filledDate: [income.filledDate, [Validators.required]],
            filledFrom: [income.filledFrom, [Validators.required]],
            filledTo: [income.filledTo, [Validators.required]],
        }));
        this.userInterviewForm.setControl('accountPreviouslyFilleds', this.$fb.array(previouslyFilledDetailsArray));


    }

    addPreviouslyFilledDetails() {
        const vehicalDetailsArray = this.userInterviewForm.get('accountPreviouslyFilleds') as FormArray;
        vehicalDetailsArray.push(this.createPreviouslyFilledFormGroup(new AccountPreviouslyFilled()));
        vehicalDetailsArray.controls.forEach((control) => {
            control.get("attorneyFee")?.addValidators(Validators.required);
            control.get("fiduciaryFee")?.addValidators(Validators.required);
            control.get("filledDate")?.addValidators(Validators.required);
            control.get("filledTo")?.addValidators(Validators.required);
            control.get("filledFrom")?.addValidators(Validators.required);
        });
    }

    remove(formDetails: any, key: any) {
        this.userInterviewForm.get(`${key}`)?.valueChanges.subscribe((value) => {
            const vehicalDetailsArray = this.userInterviewForm.get(`${formDetails}`) as FormArray;
            if (!value) {
                // If 'No' is selected, clear the vehicalDetails FormArray
                while (vehicalDetailsArray.length > 0) {
                    vehicalDetailsArray.removeAt(0);
                    vehicalDetailsArray.clearValidators;
                }
            }
        });
    }



    get previouslyFilledForm() {
        return this.userInterviewForm.get('accountPreviouslyFilleds') as FormArray;
    }


    get beneficiaryNameWhoseUnkonwAddressFilledForm() {
        return this.userInterviewForm.get('beneficiaryNameWhoseUnkonwAddress') as FormArray;
    }
    get magistrateOrderDetailListControls(): FormArray {
        const control = this.userInterviewForm?.get('magistrateOrderDetailList') as FormArray;
        return control || this.$fb.array([]);
    }

    // Helper method to check if magistrate order mode is auto
    get isMagistrateOrderModeAuto(): boolean {
        return this.userInterviewForm?.get('magistrateOrderMode')?.value === 'auto';
    }

    getLegateePerson(val: any) {
        const found = this.legateePersonClassList.find(x => x.value === val || x.property === val);
        return found ? found.property : '';
    }

    getNoticePerson(val: any) {
        const found = this.noticePersonClassList.find(x => x.value === val || x.property === val);
        return found ? found.property : '';
    }

    onNoticePersonRemoved(val: any): void {
        this.noticePersonSelectedList.splice(val, 1);
        this.selectedNoticePerson.splice(val, 1);
        this.selectedNoticePerson = this.selectedNoticePerson?.map((val) => { return val; })
    }


    noticePersonSelected(selectedValue?: any, index?: number, value?: number) {

        const res = this.noticePersonSelectedList.indexOf(selectedValue);
        if (res == -1) {
            this.noticePersonSelectedList.push(selectedValue);
        }
        else {
            this.noticePersonSelectedList.splice(res, 1);
        }
    }

    onlegateePersonRemoved(val: any): void {
        this.legateePersonSelectedList.splice(val, 1);
        this.selectedLegateePerson.splice(val, 1);
        this.selectedLegateePerson = this.selectedLegateePerson?.map((val) => { return val; })
    }

    isAllLegateePersonSelected(): boolean {
        const allValues = this.legateePersonClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);
        
        // Empty array check
        if (allValues.length === 0) return false;
        
        return allValues.every(val => this.selectedLegateePerson.includes(val));
    }

    // Toggle select all legatee persons
    toggleSelectAllLegateePerson(): void {
        const allValues = this.legateePersonClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);
        
        // Check if all values are selected
        const allSelected = this.isAllLegateePersonSelected();
        
        if (allSelected) {
            // Unselect all
            this.selectedLegateePerson = [];
            this.legateePersonSelectedList = [];
        } else {
            // Select all
            this.selectedLegateePerson = allValues;
            this.legateePersonSelectedList = [];
            
            // Add corresponding entries to legateePersonSelectedList
            this.legateePersonClassList.forEach(person => {
                if (person.property) {
                    this.legateePersonSelectedList.push(person.property);
                }
            });
        }
    }

    legateePersonSelected(selectedValue?: any, index?: number, value?: number) {

        const res = this.legateePersonSelectedList.indexOf(selectedValue);
        if (res == -1) {
            this.legateePersonSelectedList.push(selectedValue);
        }
        else {
            this.legateePersonSelectedList.splice(res, 1);
        }
    }

    updateLegateeElement(event: any, index: number) {
        if (this.legateePersonTextBoxList != undefined) {
            this.legateePersonTextBoxList[index] = event.target.value;
        }
    }

    updateNoticeElement(event: any, index: number) {
        if (this.noticePersonTextBoxList != undefined) {
            this.noticePersonTextBoxList[index] = event.target.value;
        }
    }


    removeLegateeDetails(i: number) {
        this.legateePersonTextBoxList.splice(i, 1)
    }

    removeNoticeDetails(i: number) {
        this.noticePersonTextBoxList.splice(i, 1)
    }


    addLegateeAdministerDetails() {
        if (this.legateePersonTextBoxList != undefined) {
            this.legateePersonTextBoxList.push('');
        }
    }


    addNoticeAdministerDetails() {
        if (this.noticePersonTextBoxList != undefined) {
            this.noticePersonTextBoxList.push('');
        }
    }





    getDecentHeirListForLegateePerson() {
        this.legateePersonList = [];

        if (this.surveyModal?.userInterview?.legateesDeviseesHeirs != undefined) {
            const waiverAlive = this._genericService.childrenAliveString(this.surveyModal?.userInterview?.legateesDeviseesHeirs, this.decedentHeir);
            this.surveyModal.userInterview.legateesDeviseesHeirs = waiverAlive;
        }

        if (this.surveyModal.userInterview.legateesDeviseesHeirs != undefined) {
            this.surveyModal.userInterview.legateesDeviseesHeirs.forEach((val, index) => {
                this.legateeDropDown = new dropDownList();
                const res = this.legateePersonList.indexOf(val);
                if (res == -1) {
                    this.legateePersonList.push(val);
                    this.legateeDropDown.property = val;
                    this.legateeDropDown.value = index;
                    this.legateePersonClassList.push(this.legateeDropDown);
                    this.legateePersonSelectedList.push(val);
                }
            })
        }

        let personCount = this.legateePersonClassList.length;
        if (this.matterModal.decedentHeir !== null && this.matterModal.decedentHeir.childrens !== null) {
            const isSpoursePresent = this.matterModal.decedentHeir.childrens.filter((x: ISurveySpouseChildernModel) => x.relationship == 'Surviving Spouse' && !this.matterModal?.decedentHeir?.spouseDetails[0]?.isDeceased);

            if (isSpoursePresent.length == 0 && this.matterModal.decedentHeir.spouseDetails.length > 0 && this.matterModal.decedentHeir.spouseDetails[0]?.spouseName != undefined && !this.matterModal?.decedentHeir?.spouseDetails[0]?.isDeceased) {
                this.legateePersonList.push(this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName);
                this.legateeDropDown = new dropDownList();
                this.legateeDropDown.property = this.matterModal?.decedentHeir?.spouseDetails[0]?.spouseName;
                this.legateeDropDown.value = personCount;
                this.legateePersonClassList.push(this.legateeDropDown);
                personCount += 1;
            }
            this.matterModal.decedentHeir.childrens.forEach((heir) => {
                if (heir.isDeceased === false || heir.isDeceased===null) {
                    this.legateeDropDown = new dropDownList();

                    if (heir.childrenName != null) {
                        const res = this.legateePersonSelectedList.indexOf(heir.childrenName);
                        if (res == -1) {
                            const child = heir.childrenName != undefined ? heir.childrenName : "";
                            this.legateePersonList.push(child);

                            this.legateeDropDown.property = heir.childrenName;
                            this.legateeDropDown.value = personCount;
                            this.legateePersonClassList.push(this.legateeDropDown);
                            personCount += 1;
                        }
                    }


                }
            });
        }
    }

    getDecentHeirListForNoticePerson() {
        this.noticePersonList = [];
        if (this.surveyModal.userInterview.noticeOfHearingOnAccountData == null) {
            this.surveyModal.userInterview.noticeOfHearingOnAccountData = new NoticeOfHearingOnAccountData();
        }


        if (this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList != undefined) {
            this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList.forEach((val, index) => {
                this.noticeDropDown = new dropDownList();
                const res = this.noticePersonList.indexOf(val);
                if (res == -1) {
                    this.noticePersonList.push(val);
                    this.noticeDropDown.property = val;
                    this.noticeDropDown.value = index;
                    this.noticePersonClassList.push(this.noticeDropDown);
                    this.noticePersonSelectedList.push(val);
                }
            })
        }


        let personCount = this.noticePersonClassList.length;
        if (this.matterModal.decedentHeir !== null && this.matterModal.decedentHeir.childrens !== null) {
            this.matterModal.decedentHeir.childrens.forEach((heir) => {
                this.noticeDropDown = new dropDownList();
                if (heir.childrenName != null) {
                    if (this.matterModal.openingClientDetails.didNotLeaveWill) {
                        // Only push beneficiary children
                        if (!heir.isDeceased) {
                            this.pushChild(heir, personCount);
                            personCount++;
                        }
                    } else {
                        if (this.matterModal.decedentHeir.spouseDetails.length > 0 && this.matterModal.decedentHeir.spouseDetails[0]?.spouseName != undefined && !this.matterModal?.decedentHeir?.spouseDetails[0]?.isDeceased) {
                            const isSpoursePresent = this.noticePersonClassList.filter((x: dropDownList) => x.property == this.matterModal.decedentHeir.spouseDetails[0]?.spouseName);
                            if (isSpoursePresent.length == 0) {
                                this.noticeDropDown = new dropDownList();
                                this.noticePersonList.push(this.matterModal.decedentHeir.spouseDetails[0]?.spouseName);
                                this.noticeDropDown.property = this.matterModal.decedentHeir.spouseDetails[0]?.spouseName;
                                this.noticeDropDown.value = personCount;
                                this.noticePersonClassList.push(this.noticeDropDown);
                                personCount++;
                            }
                        }
                        if (heir.relationship !== "Surviving Spouse" && heir.isDeceased == false)
                            // Push all children
                            this.pushChild(heir, personCount);
                        personCount++;
                    }

                }
            });
        }
    }

    pushChild(heir: any, personCount: any) {
        const res = this.noticePersonSelectedList.indexOf(heir.childrenName)
        if (res == -1) {
            this.noticeDropDown = new dropDownList();
            const child = heir.childrenName != undefined ? heir.childrenName : "";
            this.noticePersonList.push(child);
            this.noticeDropDown.property = heir.childrenName;
            this.noticeDropDown.value = personCount;
            this.noticePersonClassList.push(this.noticeDropDown);
            personCount += 1;
        }

    }



    onWaiverPersonRemoved(val: any): void {
        this.waiverPersonSelectedList.splice(val, 1);
        this.selectedWaiverPerson.splice(val, 1);
        this.selectedWaiverPerson = this.selectedWaiverPerson?.map((val) => { return val; })
    }

    isAllWaiverPersonSelected(): boolean {
        const allValues = this.waiverPersonClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);
        
        // Empty array check
        if (allValues.length === 0) return false;
        
        return allValues.every(val => this.selectedWaiverPerson.includes(val));
    }

    // Toggle select all waiver persons
    toggleSelectAllWaiverPerson(): void {
        const allValues = this.waiverPersonClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);
        
        // Check if all values are selected
        const allSelected = this.isAllWaiverPersonSelected();
        
        if (allSelected) {
            // Unselect all
            this.selectedWaiverPerson = [];
            this.waiverPersonSelectedList = [];
        } else {
            // Select all
            this.selectedWaiverPerson = allValues;
            this.waiverPersonSelectedList = [];
            
            // Add corresponding entries to waiverPersonSelectedList
            this.waiverPersonClassList.forEach(person => {
                if (person.property) {
                    this.waiverPersonSelectedList.push(person.property);
                }
            });
        }
    }

    getWaiverPerson(val: any) {
        const found = this.waiverPersonClassList.find(x => x.value === val || x.property === val);
        return found ? found.property : '';
    }

    waiverPersonSelected(selectedValue?: any, index?: number, value?: number) {

        const res = this.waiverPersonSelectedList.indexOf(selectedValue);
        if (res == -1) {
            this.waiverPersonSelectedList.push(selectedValue);
        }
        else {
            this.waiverPersonSelectedList.splice(res, 1);
        }
    }
    updateWaiverElement(event: any, index: number) {
        if (this.waiverPersonTextBoxList != undefined) {
            this.waiverPersonTextBoxList[index] = event.target.value;
        }
    }

    removeWaiverDetails(i: number) {
        this.waiverPersonTextBoxList.splice(i, 1)
    }

    addWaiverAdministerDetails() {
        if (this.waiverPersonTextBoxList != undefined) {
            this.waiverPersonTextBoxList.push('');
        }
    }

    get reimbursementFilledForm() {
        const value = this.userInterviewForm.get('reimbursementForCosts') as FormArray;
        return this.userInterviewForm.get('reimbursementForCosts') as FormArray;
    }

    removechildernDetails(formDetails: any, key: any, index: number) {
        const vehicalDetailsArray = this.userInterviewForm.get(`${formDetails}`) as FormArray;
        vehicalDetailsArray.removeAt(index);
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


    validateText(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;

        if (charCode == 46) {
            const spilltedValue = e.target.value.split('.');
            if (spilltedValue.length > 1) {
                return true;
            }
        }
        if (charCode > 31 && (charCode < 48 || charCode > 57) && charCode != 46) {
            return true
        }

        return false
    }

    validateNoRoundOff(e: any, index: number, formfield: string, formArrayName: string) {
        if (e.target.value === '') {
            console.log("");
        } else {
            let unFormattedValue = e.target.value.toString().replace(/,/g, ''); // Remove existing commas
            // Check if the input contains a decimal point
            if (!unFormattedValue.includes('.')) {
                // If not, append '.00' to ensure two decimal places are always displayed
                unFormattedValue += '.00';
            }
            // Convert the value to a number and round it to two decimal places
            const numberValue = parseFloat(unFormattedValue);
            // Format the number with commas
            const formattedValue = numberValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            // Assign the formatted value to the input field
            e.target.value = formattedValue;
        }
    }

    goToNextStep(): void {
        this.saveAccoutningSurveyByFetch();
    }


    async removingCommasFromAmount() {
        const unformattedValue = this.surveyModal.userInterview.accountPreviouslyFilleds;
        unformattedValue.map((item) => {
            let cleanedvalue = item.attorneyFee?.replace(/[^\d.-]/g, '');
            if (cleanedvalue) {
                item.attorneyFee = cleanedvalue
            }

            cleanedvalue = item.fiduciaryFee?.replace(/[^\d.-]/g, '');
            if (cleanedvalue) {
                item.attorneyFee = cleanedvalue
            }
            return item
        });

        const unformattedValue2 = this.surveyModal.userInterview.attorneyFees;
        if (unformattedValue2 != undefined) {
            unformattedValue2.map((item) => {
                const cleanedvalue = item.amount?.replace(/[^\d.-]/g, '');
                if (cleanedvalue) {
                    item.amount = cleanedvalue
                }

                return item
            });
        }
        const unformattedValue3 = this.surveyModal.userInterview.fiduciaryFees;
        if (unformattedValue3 != undefined) {
            unformattedValue3.map((item) => {
                const cleanedvalue = item.amount?.replace(/[^\d.-]/g, '');
                if (cleanedvalue) {
                    item.amount = cleanedvalue
                }
                return item
            });
        }
        const unformattedValue4 = this.surveyModal.userInterview.reimbursementForCosts;
        if (unformattedValue4 != undefined) {
            unformattedValue4.map((item) => {
                const cleanedvalue = item.amount?.replace(/[^\d.-]/g, '');
                if (cleanedvalue) {
                    item.amount = cleanedvalue
                }
                return item
            })
        }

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

    populateReimbursementFilledDetails() {
        this.userInterviewForm.controls['anyReimbursementForCost'].setValue(this.surveyModal.userInterview.anyReimbursementForCost)
        this.userInterviewForm.controls['isAccountProviouslyFilled'].setValue(this.surveyModal.userInterview.isAccountProviouslyFilled)

        this.surveyModal.userInterview.reimbursementForCosts.forEach(x => {
            x.amount = x.amount?.replace(/[^\d.-]/g, '');
        });
        this.selectedReimbursement = this.surveyModal.userInterview.reimbursementForCosts;

        const previouslyFilledDetailsArray = this.surveyModal.userInterview.reimbursementForCosts.map(income => this.$fb.group({
            fromDate: [income.fromDate],
            toDate: [income.toDate],
            disbursementName: [income.disbursementName],
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
        }));
        this.userInterviewForm.setControl('reimbursementForCosts', this.$fb.array(previouslyFilledDetailsArray));
    }

    addBeneficiaryNameDetails() {
        const vehicalDetailsArray = this.userInterviewForm.get('beneficiaryNameWhoseUnkonwAddress') as FormArray;
        vehicalDetailsArray.controls.push();
    }

    removeReimbursement(formName: string) {
        this.userInterviewForm.controls[`${formName}`].patchValue(null);
        let formName1 = this.userInterviewForm.controls[`${formName}`];
        this.userInterviewForm.controls[`${formName}`].setValidators(null);
        this.userInterviewForm.controls[`${formName}`].clearValidators();
        this.userInterviewForm.controls[`${formName}`].updateValueAndValidity();
        this.userInterviewForm.updateValueAndValidity();
        formName1 = this.userInterviewForm.controls[`${formName}`];

    }

    addReimbursement(formName: string) {


        const formName1 = this.userInterviewForm.controls[`${formName}`];
        this.userInterviewForm.controls[`${formName}`].addValidators(Validators.required);

        if (formName == 'beginingBalance') {
            this.userInterviewForm.controls[`${formName}`].setValue(0);
        }
        this.userInterviewForm.controls[`${formName}`].updateValueAndValidity();
        this.userInterviewForm.updateValueAndValidity();
    }

    onIsBeneficiaryShareChange(value: boolean) {
        const control = this.userInterviewForm.get('beneficiaryShareDetailList') as FormArray;
        if (control && Array.isArray(control.value)) {
            const updated = control.value.map((item: any, idx: number) => {
                const formGroup = control.at(idx) as FormGroup;
                const shareCtrl = formGroup?.get('sharePercentage');
                if (shareCtrl) {
                    if (value === true) {
                        shareCtrl.setValidators([Validators.required, Validators.min(0), Validators.max(100)]);
                    } else {
                        shareCtrl.clearValidators();
                    }
                    shareCtrl.updateValueAndValidity();
                }
                return {
                    ...item,
                    sharePercentage: value === true ? item.sharePercentage : ''
                };
            });
            control.setValue(updated);
        }
    }

    async saveAccoutningSurveyByFetch() {
        this.isFormCorrectlyFilled = true;
        this.userInterviewForm.updateValueAndValidity();

        if (this.userInterviewForm.valid) {
            this.checkForNull();
            if (!this.isFormCorrectlyFilled) {
                return;
            }
            this.removingCommasFromAmount();
            this.isSubmitted = true;
            this.isFormValid = true;

            // Convert sharePercentage to number before sending to API
            const formValue = { ...this.userInterviewForm.value };

            // Remove magistrateOrderMode from payload
            if ('magistrateOrderMode' in formValue) {
                delete formValue.magistrateOrderMode;
            }
            if (formValue.beneficiaryShareDetailList && Array.isArray(formValue.beneficiaryShareDetailList)) {
                formValue.beneficiaryShareDetailList = formValue.beneficiaryShareDetailList.map((item: any) => ({
                    ...item,
                    sharePercentage: item.sharePercentage !== '' && item.sharePercentage !== null && item.sharePercentage !== undefined ? Number(item.sharePercentage) : null
                }));

                // Only check for 100% sum if isBeneficiaryShare is true
                if (formValue.isBeneficiaryShare === true) {
                    const totalShare = formValue.beneficiaryShareDetailList.reduce((sum: number, item: any) => {
                        const val = typeof item.sharePercentage === 'number' ? item.sharePercentage : Number(item.sharePercentage);
                        return sum + (isNaN(val) ? 0 : val);
                    }, 0);

                    if (totalShare !== 100) {
                        this.toastr.error(
                            'The sum of all beneficiary shares must be exactly 100%. Currently it is ' + totalShare + '%.',
                            'Share Percentage Error',
                            {
                                timeOut: 3000,
                                closeButton: true,
                            } as IndividualConfig
                        );
                        return;
                    }
                }
            }
            if(this.userInterviewForm.get('isMagistrateOrderManual')?.value === true) {
                // Check if total cost amount exactly matches the available reimbursement amount
                const totalCostAmount = this.getTotalCostAmount();
                if (totalCostAmount !== this.totalCostsAndExpenses) {
                    this.toastr.error(
                        `Total reimbursement cost must equal $${this.totalCostsAndExpenses.toLocaleString()}`,
                        'Error',
                        {
                            timeOut: 5000,
                            closeButton: true,
                        } as IndividualConfig
                    );
                    return;
                }

            }
            // Convert remainingBalanceInFiduciaryHand to string if present
            if (formValue.remainingBalanceInFiduciaryHand !== undefined && formValue.remainingBalanceInFiduciaryHand !== null) {
                formValue.remainingBalanceInFiduciaryHand = String(formValue.remainingBalanceInFiduciaryHand);
            }
            this.surveyModal.userInterview = formValue;

            // Format reimbursementForCosts amounts to 2 decimal places with thousand separators
            if (this.surveyModal.userInterview.reimbursementForCosts && Array.isArray(this.surveyModal.userInterview.reimbursementForCosts)) {
                this.surveyModal.userInterview.reimbursementForCosts.forEach(item => {
                    if (item.amount) {
                        const cleanedvalue = item.amount.replace(/[^\d.-]/g, '');
                        if (cleanedvalue) {
                            // Parse to number and format to 2 decimal places with thousand separators
                            const numericValue = parseFloat(cleanedvalue);
                            // Check if it's a valid number before formatting
                            if (!isNaN(numericValue)) {
                                item.amount = numericValue.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                });
                            }
                        }
                    }
                });
            }

            // Format date fields for storage before sending payload

            this.waiverPersonSelectedList.forEach(x => {
                if (this.surveyModal.userInterview.waiverPersonList != undefined) {
                    if (this.surveyModal.userInterview.waiverPersonList.indexOf(x) == -1) {
                        this.surveyModal.userInterview.waiverPersonList.push(x);
                    }
                }
            });
            this.waiverPersonTextBoxList.forEach(x => {
                if (this.surveyModal.userInterview.waiverPersonList != undefined) {
                    this.surveyModal.userInterview.waiverPersonList.push(x);
                }
            });

            this.legateePersonSelectedList.forEach(x => {
                if (this.surveyModal.userInterview.legateesDeviseesHeirs != undefined) {
                    if (this.surveyModal.userInterview.legateesDeviseesHeirs.indexOf(x) == -1) {
                        this.surveyModal.userInterview.legateesDeviseesHeirs.push(x);
                    }
                }
            });

            this.legateePersonTextBoxList.forEach(x => {
                if (this.surveyModal.userInterview.legateesDeviseesHeirs != undefined) {
                    this.surveyModal.userInterview.legateesDeviseesHeirs.push(x);
                }
            });

            this.noticePersonSelectedList.forEach(x => {
                if (this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList != undefined) {
                    this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnTime = this.noticeOfHearingOnTime;
                    this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnDate = this.noticeOfHearingOnDate;
                    if (this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList.indexOf(x) == -1) {
                        this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList.push(x);
                    }
                }
            });

            this.noticePersonTextBoxList.forEach(x => {
                if (this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList != undefined) {
                    this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList.push(x);
                }
            });





            this.validateCertificationOfTermination();
            this.formatDateFieldsForStorage();
            const model = this.surveyModal;
            model.userInterview.beneficiaryNameWhoseUnkonwAddress = this.beneficiaryList;
            this.loader.setLoading(true);
            if (model.userInterview != null && model.userInterview.beginingBalance != null && model.userInterview.beginingBalance == 0) {
                model.userInterview.beginingBalance = "0";
            }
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

            this.isDataSaved = rsponseBody.data.updateAccountSurvey;
            if (this.isDataSaved) {
                const customEvent = new CustomEvent('surveyUpdated', { detail: { 
                    selectedRoute: 'accounting-user-interview',
                    isNavigateToNext: true
                } });
                window.dispatchEvent(customEvent);
                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
                this.confirmPopUp();

            }

        }
        else {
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
        }
    }

    get fiduciaryAccountAddressFilledForm() {
        return this.userInterviewForm.get('fiduciaryAccountPeriods') as FormArray;
    }

    get fiduciaryControl() {
        return (this.userInterviewForm.controls['fiduciaryAccountPeriods'] as FormGroup).controls;
    }


    addBeneficiaryName() {
        this.beneficiaryList.push('');
    }

    removeBeneficiaryName(i: number) {
        this.beneficiaryList.splice(i, 1);
    }


    validateNoRoundOffForList(e: any, index: number, formfield: string, formArrayName: string) {
        this.beneficiaryList[index] = e.target.value;
        this.checkForNull();
    }

    deleteBeneficaryData() {
        this.beneficiaryList = [];
    }

    checkForNull() {
        let value = 0;
        if (this.userInterviewForm?.value?.anyBeneficiaryNameWhoseUnkonwAddress) {
            if (this.beneficiaryList.length == 0) {
                this.isSubmitted = true;
                this.isFormValid = false;
                this.isFormCorrectlyFilled = false;
                return;
            }
            this.beneficiaryList.forEach((x: string, index: number) => {
                if (x == "") {
                    this.isSubmitted = true;
                    this.isFormCorrectlyFilledStatus[index] = false;
                    this.isFormCorrectlyFilled = false;
                    value = index;
                    return;
                }
                else {
                    this.isFormCorrectlyFilledStatus[index] = true;

                }
            });
            if (!this.isFormCorrectlyFilled) {
                return;
            }
            this.isFormCorrectlyFilled = true;
        }
    }

    goToPrevStep(): void {
        const customEvent = new CustomEvent('navigateBack', { detail: { 
            selectedRoute: 'accounting-user-interview',
            isNavigateToBack: true
        } });
        window.dispatchEvent(customEvent);
        this.emitStepChange.emit(this.activeStep - 1);
    }

    validateString(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;

        if (charCode == 46) {
            const spilltedValue = e.target.value.split('.');
            if (spilltedValue.length > 1) {
                return true;
            }
        }
        if (charCode > 31 && (charCode < 48 || charCode > 57) && charCode != 46) {
            return true
        }

        return false
    }
    removeTerminationAttorneyFee() {
        this.userInterviewForm.controls["waivedByCounselOfRecordForAttorney"].patchValue(null);
        this.userInterviewForm.controls["paidToCounselOfRecordForAttorney"].patchValue(null);
        this.userInterviewForm.controls["paidToCounselOfRecordAmountForAttorney"].patchValue(null);
    }
    removeTerminationFiduciaryFee() {
        this.userInterviewForm.controls["waivedByCounselOfRecordForFiduciary"].patchValue(null);
        this.userInterviewForm.controls["paidToCounselOfRecordForFiduciary"].patchValue(null);
        this.userInterviewForm.controls["paidToCounselOfRecordAmountForFiduciary"].patchValue(null);
    }
    checkOneOfCertificateOfTermination(controlName: string) {
        if (controlName == 'waivedByCounselOfRecordForAttorney') {
            if (this.userInterviewForm.value['waivedByCounselOfRecordForAttorney'] == true) {
                this.userInterviewForm.controls['paidToCounselOfRecordForAttorney'].patchValue(false);
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForAttorney'].patchValue(null);
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForAttorney'].disable();
            }
        }
        if (controlName == 'paidToCounselOfRecordForAttorney') {
            if (this.userInterviewForm.value['paidToCounselOfRecordForAttorney'] == true) {
                this.userInterviewForm.controls['waivedByCounselOfRecordForAttorney'].patchValue(false);
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForAttorney'].enable();
            }
            else {
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForAttorney'].patchValue(null);
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForAttorney'].disable();
            }
        }

        if (controlName == 'waivedByCounselOfRecordForFiduciary') {
            if (this.userInterviewForm.value['waivedByCounselOfRecordForFiduciary'] == true) {
                this.userInterviewForm.controls['paidToCounselOfRecordForFiduciary'].patchValue(false);
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForFiduciary'].patchValue(null);
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForFiduciary'].disable();
            }
        }
        if (controlName == 'paidToCounselOfRecordForFiduciary') {
            if (this.userInterviewForm.value['paidToCounselOfRecordForFiduciary'] == true) {
                this.userInterviewForm.controls['waivedByCounselOfRecordForFiduciary'].patchValue(false);
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForFiduciary'].enable();
            }
            else {
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForFiduciary'].patchValue(null);
                this.userInterviewForm.controls['paidToCounselOfRecordAmountForFiduciary'].disable();
            }
        }
    }
    validateCertificationOfTermination() {
        if (this.userInterviewForm.value['haveCertificateOfTerminationAttorneyFee'] == true) {
            if (this.userInterviewForm.value['paidToCounselOfRecordForAttorney'] == true || this.userInterviewForm.value['waivedByCounselOfRecordForAttorney'] == true) {
                this.userInterviewForm.controls['haveCertificateOfTerminationAttorneyFee'].patchValue(true);
                this.surveyModal.userInterview.haveCertificateOfTerminationAttorneyFee = true;
            }
            else {
                this.userInterviewForm.controls['haveCertificateOfTerminationAttorneyFee'].patchValue(false);
                this.surveyModal.userInterview.haveCertificateOfTerminationAttorneyFee = false;
            }
        }
        if (this.userInterviewForm.value['haveCertificateOfTerminationFiduciaryFee'] == true) {
            if (this.userInterviewForm.value['paidToCounselOfRecordForFiduciary'] == true || this.userInterviewForm.value['waivedByCounselOfRecordForFiduciary'] == true) {
                this.userInterviewForm.controls['haveCertificateOfTerminationFiduciaryFee'].patchValue(true);
                this.surveyModal.userInterview.haveCertificateOfTerminationFiduciaryFee = true;
            }
            else {
                this.userInterviewForm.controls['haveCertificateOfTerminationFiduciaryFee'].patchValue(false);
                this.surveyModal.userInterview.haveCertificateOfTerminationFiduciaryFee = false;
            }
        }
    }
    removeDataClick() {
        this.userInterviewForm.controls['extendEstateAdministrationSixMonthText'].patchValue(null);
    }
    handleNoClick() {
        if (this.surveyModal.userInterview != null) {
            this.userInterviewForm.controls['commencedProceedingContesting'].patchValue(null);
            this.userInterviewForm.controls['filedElectionAgainstWill'].patchValue(null);
            this.userInterviewForm.controls['executorIsParty'].patchValue(null);
            this.userInterviewForm.controls['estateIsInsolvent'].patchValue(null);
            this.userInterviewForm.controls['noneOfTheAbove'].patchValue(null);
        }
    }
    handleNoneOfTheAboveChange() {
        const val = this.userInterviewForm.controls['noneOfTheAbove'].value;

        if (val) {
            // If "None of the above" is selected, disable other checkboxes
            this.userInterviewForm.controls['commencedProceedingContesting'].patchValue(false);
            this.userInterviewForm.controls['filedElectionAgainstWill'].patchValue(false);
            this.userInterviewForm.controls['executorIsParty'].patchValue(false);
            this.userInterviewForm.controls['estateIsInsolvent'].patchValue(false);

            this.userInterviewForm.controls['commencedProceedingContesting'].disable();
            this.userInterviewForm.controls['filedElectionAgainstWill'].disable();
            this.userInterviewForm.controls['executorIsParty'].disable();
            this.userInterviewForm.controls['estateIsInsolvent'].disable();

        }
        else {
            this.userInterviewForm.controls['commencedProceedingContesting'].enable();
            this.userInterviewForm.controls['filedElectionAgainstWill'].enable();
            this.userInterviewForm.controls['executorIsParty'].enable();
            this.userInterviewForm.controls['estateIsInsolvent'].enable();
        }

    }

    valueChanges() {

        this.userInterviewForm.controls["fiduciaryAccountPeriods"].get("accountTypes")?.addValidators(Validators.required);
        this.userInterviewForm.controls["fiduciaryAccountPeriods"].get("accountTypes")?.updateValueAndValidity();

        this.userInterviewForm.controls["fiduciaryAccountPeriods"].get("accountServedFrom")?.addValidators(Validators.required);
        this.userInterviewForm.controls["fiduciaryAccountPeriods"].get("accountServedFrom")?.updateValueAndValidity();
        this.userInterviewForm.controls["fiduciaryAccountPeriods"].get("accountServedTo")?.addValidators(Validators.required);
        this.userInterviewForm.controls["fiduciaryAccountPeriods"].get("accountServedTo")?.updateValueAndValidity();
        this.userInterviewForm.updateValueAndValidity();

        this.checkForLieuOfAccount();
    }

    changeCheckBox(checkFrom: string) {

        if (checkFrom == "isAttorney") {
            const isChecked = this.userInterviewForm.controls['isAttorney'].value;
            if (isChecked) {
                this.userInterviewForm.controls['isGuradian'].setValue(false);
                this.userInterviewForm.controls['isTrustee'].setValue(false);
                this.userInterviewForm.controls['isFiduciary'].setValue(false);
            }
        }

        else if (checkFrom == "isGuradian") {
            const isChecked = this.userInterviewForm.controls['isGuradian'].value;
            if (isChecked) {
                this.userInterviewForm.controls['isAttorney'].setValue(false);
                this.userInterviewForm.controls['isTrustee'].setValue(false);
                this.userInterviewForm.controls['isFiduciary'].setValue(false);
            }
        }

        else if (checkFrom == "isTrustee") {
            const isChecked = this.userInterviewForm.controls['isTrustee'].value;
            if (isChecked) {
                this.userInterviewForm.controls['isAttorney'].setValue(false);
                this.userInterviewForm.controls['isGuradian'].setValue(false);
                this.userInterviewForm.controls['isFiduciary'].setValue(false);
            }
        }

        else if (checkFrom == "isFiduciary") {
            const isChecked = this.userInterviewForm.controls['isFiduciary'].value;
            if (isChecked) {
                this.userInterviewForm.controls['isAttorney'].setValue(false);
                this.userInterviewForm.controls['isGuradian'].setValue(false);
                this.userInterviewForm.controls['isTrustee'].setValue(false);
            }
        }
    }

    checkForLieuOfAccount() {
        const value = this.userInterviewForm.controls["fiduciaryAccountPeriods"].get("accountTypes")?.value;
        if (value == "Statement in Lieu of Account") {
            if (this.surveyModal.userInterview != undefined && this.surveyModal.userInterview.fiduciaryAccountPeriods != null) {
                this.surveyModal.userInterview.fiduciaryAccountPeriods.accountTypes = "Statement in Lieu of Account";
                this.steps[6].questionTo = this._questionAttempted.countAttemptedFromWhitelist(this.surveyModal.userInterview, ACCOUNTING_QUESTION_COUNT_KEYS);
                this.steps[6].questionFrom = 3;
            }
            this.isLieuAccount = true;
        }
        else {
            if (this.surveyModal.userInterview != undefined && this.surveyModal.userInterview.fiduciaryAccountPeriods != null) {
                this.surveyModal.userInterview.fiduciaryAccountPeriods.accountTypes = value;
                this.steps[6].questionTo = this._questionAttempted.countAttemptedFromWhitelist(this.surveyModal.userInterview, ACCOUNTING_QUESTION_COUNT_KEYS);
                this.steps[6].questionFrom = 18;
            }
            this.isLieuAccount = false;
        }
    }
    onMagistrateOrderModeChange(mode: 'auto' | 'manual') {
        this.userInterviewForm.patchValue({
            magistrateOrderMode: mode,
            isMagistrateOrderAuto: mode === 'auto',
            isMagistrateOrderManual: mode !== 'auto'
        });
        
        const magistrateOrderDetailList = this.userInterviewForm.get('magistrateOrderDetailList') as FormArray;
        
        if (mode === 'auto') {
            // No clicked - make magistrateOrderDetailList empty and set flags to clear cost fields and fiduciary name
            this.shouldClearCostFields = true;
            magistrateOrderDetailList.clear();
        } else {
            // Yes clicked - populate magistrateOrderDetailList using createMagistrateOrderDetailList
            magistrateOrderDetailList.clear(); // Clear first
            const newDetailList = this.createMagistrateOrderDetailList(true);
            newDetailList.forEach(detail => {
                magistrateOrderDetailList.push(detail);
            });
        }
    }

    private createMagistrateOrderDetailList(fromYes?: boolean) {
        if (!fromYes) {
            const magistrateOrderMode = this.surveyModal.userInterview.magistrateOrderMode;
            const isMagistrateOrderAuto = this.surveyModal.userInterview.isMagistrateOrderAuto;
            
            if (magistrateOrderMode === 'auto' || isMagistrateOrderAuto === true) {
                return [];
            }
        }
        const result: any[] = [];
        if (this.surveyModal?.disbursements?.attorneyFees && this.surveyModal.disbursements.attorneyFees.length > 0) {
                this.surveyModal.disbursements.attorneyFees.forEach((fee: any, index: number) => {
                    let feeAmount = fee.amount;
                    // if (typeof feeAmount === 'string') {
                    //     feeAmount = feeAmount.replace(/,/g, '').trim();
                    // }
                    const costValue = this.shouldClearCostFields ? '' : this.surveyModal.userInterview.magistrateOrderDetailList[index]?.cost
                    result.push(this.$fb.group({
                        isAttorney: [true],
                        isFiduciary: [false],
                        isAdmin: [false],
                        fees: [feeAmount || '0'],
                        cost: [costValue || '', [Validators.required]],
                        attorneyName: [fee.name || ''],
                        fiduciaryName: ['']
                    }));
                });
        }
        if (this.surveyModal?.disbursements?.fiduciaryFees && this.surveyModal.disbursements.fiduciaryFees.length > 0) {
            // Get existing fiduciaryName from magistrateOrderDetailList where isFiduciary is true
            let existingFiduciaryName = '';
            let existingFiduciaryCost = '';
            // Check if form is initialized before trying to access it
            if (this.surveyModal && this.surveyModal.userInterview && Array.isArray(this.surveyModal.userInterview.magistrateOrderDetailList)) {
                const magistrateOrderDetailList = this.surveyModal.userInterview.magistrateOrderDetailList;
                if (magistrateOrderDetailList && magistrateOrderDetailList.length > 0) {
                    const fiduciaryItem = magistrateOrderDetailList.find(control => 
                        control.isFiduciary === true
                    );
                    if (fiduciaryItem) {
                        existingFiduciaryName = fiduciaryItem.fiduciaryName || '';
                        existingFiduciaryCost = fiduciaryItem.cost || '';
                    }
                }
            }
            
            const fiduciaryCostValue = this.shouldClearCostFields ? '' : existingFiduciaryCost;
            const fiduciaryNameValue = this.shouldClearCostFields ? '' : existingFiduciaryName;
            result.push(this.$fb.group({
                isAttorney: [false],
                isFiduciary: [true],
                isAdmin: [false],
                fees: [this.formatCurrency(this.fiduciaryFeesTotal).toString() || '0'],
                cost: [fiduciaryCostValue || '', [Validators.required]],
                attorneyName: [''],
                fiduciaryName: [fiduciaryNameValue || '', [Validators.required]]
            }));
        }
        
        // Reset the flags after processing
        this.shouldClearCostFields = false;
        
        return result;
    }

    // Check if all notice persons are selected
    isAllNoticePersonSelected(): boolean {
        const allValues = this.noticePersonClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);
        
        // Empty array check
        if (allValues.length === 0) return false;
        
        return allValues.every(val => this.selectedNoticePerson.includes(val));
    }

    // Toggle select all notice persons
    toggleSelectAllNoticePerson(): void {
        const allValues = this.noticePersonClassList
            .map(item => item.value)
            .filter((v): v is number => v !== undefined);
        
        // Check if all values are selected
        const allSelected = this.isAllNoticePersonSelected();
        
        if (allSelected) {
            // Unselect all
            this.selectedNoticePerson = [];
            this.noticePersonSelectedList = [];
        } else {
            // Select all
            this.selectedNoticePerson = allValues;
            this.noticePersonSelectedList = [];
            
            // Add corresponding entries to noticePersonSelectedList
            this.noticePersonClassList.forEach(person => {
                if (person.property) {
                    this.noticePersonSelectedList.push(person.property);
                }
            });
        }
    }

    // Compare function for mat-select to properly maintain selections
    compareSelectedItems(o1: any, o2: any): boolean {
        return o1 === o2;
    }

    // Check if all beneficiaries are selected
    isAllBeneficiariesSelected(): boolean {
        if (this.selectedCountry.length === 0) return false;
        
        // Check if each item in selectedCountry exists in selectedBeneficiaries
        return this.selectedCountry.every(country => 
            this.selectedBeneficiaries.includes(country)
        );
    }

    // Toggle select all beneficiaries
    toggleSelectAllBeneficiaries(): void {
        const allSelected = this.isAllBeneficiariesSelected();
        
        if (allSelected) {
            // Unselect all
            this.selectedBeneficiaries = [];
            this.beneficiarySelectedList = [];
        } else {
            // Select all
            this.selectedBeneficiaries = [...this.selectedCountry];
            this.beneficiarySelectedList = [...this.selectedCountry];
        }
        
        // Create a new array to ensure Angular change detection picks up the change
        this.selectedBeneficiaries = [...this.selectedBeneficiaries];
        
        // Update the form control
        this.userInterviewForm.controls["beneficiaryListOfSpecificBequestPerson"].setValue(this.selectedBeneficiaries);
        
        // Update the model directly for immediate persistence
        if (this.surveyModal && this.surveyModal.userInterview) {
            this.surveyModal.userInterview.beneficiaryListOfSpecificBequestPerson = [...this.selectedBeneficiaries];
        }
    }

    // Handle individual beneficiary selection
    onBeneficiarySelectionChange(event: any): void {
        // Update the form control with the selected values
        this.userInterviewForm.controls["beneficiaryListOfSpecificBequestPerson"].setValue(this.selectedBeneficiaries);
        
        // Update the model directly for immediate persistence
        if (this.surveyModal && this.surveyModal.userInterview) {
            this.surveyModal.userInterview.beneficiaryListOfSpecificBequestPerson = [...this.selectedBeneficiaries];
        }
    }

    allowNumbers(event: KeyboardEvent) {
        const key = event.key;
        const input = event.target as HTMLInputElement;

        if (
            !/^\d$/.test(key) &&
            key !== '.' &&
            key !== 'Backspace' &&
            key !== 'Tab' &&
            key !== 'ArrowLeft' &&
            key !== 'ArrowRight'
        ) {
            event.preventDefault();
        }

        // Prevent multiple decimals
        if (key === '.' && input.value.includes('.')) {
            event.preventDefault();
        }
    }

    formatAmount(field: string, index?: number) {
        let control;
        if (field === 'cost' && index !== undefined) {
            // control = this.benefits.at(index).get(field);
            control = this.magistrateOrderDetailListControls.at(index).get(field);
        } 

        if (control && control.value) {
            const value = parseFloat(control.value.replace(/,/g, ''));
            if (!isNaN(value)) {
                control.setValue(value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
            }
        }
    }

    onReimbursementChange(event: any): void {
        this.selectedReimbursement = event;
        
        // Update FormArray properly
        const reimbursementFormArray = this.userInterviewForm.get('reimbursementForCosts') as FormArray;
        reimbursementFormArray.clear();
        
        this.selectedReimbursement.forEach((item: any) => {
            reimbursementFormArray.push(this.$fb.group({
                amount: [item.amount],
                disbursementName: [item.disbursementName || ''],
                fromDate: [item.fromDate || ''],
                toDate: [item.toDate || '']
            }));
        });
        
        // Update survey modal data
        if (this.surveyModal && this.surveyModal.userInterview) {
            this.surveyModal.userInterview.reimbursementForCosts = [...this.selectedReimbursement];
        }
        this.totalCostsAndExpenses = this.selectedReimbursement.reduce((sum: number, item: any) => {
            let amt = item.amount;
            if (typeof amt === 'string') {
                amt = amt.replace(/,/g, '').trim();
            }
            const num = parseFloat(amt) || 0;
            return sum + num;
        }, 0);
    }

    onReimbursementForCostChange(value: boolean): void {
        if (!value) {
            // No clicked - clear all reimbursement data
            this.selectedReimbursement = [];
            this.totalCostsAndExpenses = 0;
            
            // Clear form control
            const reimbursementFormArray = this.userInterviewForm.get('reimbursementForCosts') as FormArray;
            reimbursementFormArray.clear();
            
            // Clear survey modal data
            if (this.surveyModal && this.surveyModal.userInterview) {
                this.surveyModal.userInterview.reimbursementForCosts = [];
            }
        }
    }

    // Remove a selected beneficiary
    onReimbursementRemoved(index: number): void {
        const removedItem = this.selectedReimbursement.splice(index, 1);
        this.userInterviewForm.patchValue({
            reimbursementForCosts: this.selectedReimbursement.map((item: any) => {
                return item;
            })
        });

        if (removedItem && removedItem.length > 0) {
            let amt = removedItem[0].amount;
            if (typeof amt === 'string') {
                amt = amt.replace(/,/g, '').trim();
            }
            const num = parseFloat(amt) || 0;
            this.totalCostsAndExpenses -= num;
        }
    }

    getReimbursementSelected(val: any) {
        return val.disbursementName ? `${val.disbursementName}: $${val.amount}` : `$${val.amount}`;
    }

    onBeneficiaryRemoved(index: number): void {
        const removedItem = this.selectedBeneficiaries[index];
        this.selectedBeneficiaries.splice(index, 1);
        
        // Remove from the selected list if it exists there
        const listIndex = this.beneficiarySelectedList.indexOf(removedItem);
        if (listIndex >= 0) {
            this.beneficiarySelectedList.splice(listIndex, 1);
        }
        
        // Create a new array to trigger change detection
        this.selectedBeneficiaries = [...this.selectedBeneficiaries];
        
        // Update the form control
        this.userInterviewForm.controls["beneficiaryListOfSpecificBequestPerson"].setValue(this.selectedBeneficiaries);
        
        // Update the model directly for immediate persistence
        if (this.surveyModal && this.surveyModal.userInterview) {
            this.surveyModal.userInterview.beneficiaryListOfSpecificBequestPerson = [...this.selectedBeneficiaries];
        }
    }

    /**
     * Format date fields for storage before sending payload
     */
    private formatDateFieldsForStorage(): void {
        // Format fiduciaryAccountPeriods date fields
        if (this.surveyModal.userInterview.fiduciaryAccountPeriods) {
            if (this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedFrom) {
                this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedFrom = 
                    this._dateUtils.formatDateForStorage(this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedFrom);
            }
            if (this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedTo) {
                this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedTo = 
                    this._dateUtils.formatDateForStorage(this.surveyModal.userInterview.fiduciaryAccountPeriods.accountServedTo);
            }
        }

        // Format accountPreviouslyFilleds date fields
        if (this.surveyModal.userInterview.accountPreviouslyFilleds && Array.isArray(this.surveyModal.userInterview.accountPreviouslyFilleds)) {
            this.surveyModal.userInterview.accountPreviouslyFilleds.forEach(account => {
                if (account.filledDate) {
                    account.filledDate = this._dateUtils.formatDateForStorage(account.filledDate);
                }
                if (account.filledFrom) {
                    account.filledFrom = this._dateUtils.formatDateForStorage(account.filledFrom);
                }
                if (account.filledTo) {
                    account.filledTo = this._dateUtils.formatDateForStorage(account.filledTo);
                }
            });
        }

        // Format reimbursementForCosts date fields
        if (this.surveyModal.userInterview.reimbursementForCosts && Array.isArray(this.surveyModal.userInterview.reimbursementForCosts)) {
            this.surveyModal.userInterview.reimbursementForCosts.forEach(reimbursement => {
                if (reimbursement.fromDate) {
                    reimbursement.fromDate = this._dateUtils.formatDateForStorage(reimbursement.fromDate);
                }
                if (reimbursement.toDate) {
                    reimbursement.toDate = this._dateUtils.formatDateForStorage(reimbursement.toDate);
                }
            });
        }
        if(this.surveyModal.userInterview.noticeOfHearingOnAccountData && this.noticeOfHearingOnDate) {
            this.surveyModal.userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnDate = this._dateUtils.formatDateForStorage(this.noticeOfHearingOnDate);
        }
    }

    /**
     * Calculate the total cost amount from all magistrate order detail items
     */
    getTotalCostAmount(): number {
        const magistrateOrderDetailList = this.userInterviewForm.get('magistrateOrderDetailList') as FormArray;
        let totalCost = 0;
        
        if (magistrateOrderDetailList && magistrateOrderDetailList.controls) {
            magistrateOrderDetailList.controls.forEach((control: any) => {
                const costValue = control.get('cost')?.value;
                if (costValue) {
                    // Remove commas and convert to number
                    const numericValue = parseFloat(costValue.toString().replace(/,/g, ''));
                    if (!isNaN(numericValue)) {
                        totalCost += numericValue;
                    }
                }
            });
        }
        
        return Math.round(totalCost * 100) / 100;
    }

    /**
     * Format a numeric value with thousand separators and 2 decimal places
     * @param value - The numeric value to format
     * @returns Formatted string with thousand separators and 2 decimal places
     */
    formatCurrency(value: number): string {
        return value.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
}