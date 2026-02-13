/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-inferrable-types */
import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges, ViewEncapsulation } from '@angular/core';
import { ASUserInterview, AccountingSurvey, Disbursement, IInventorySurveyDecedentDeptModel, IInventorySurveyModel, IMatterModel, IS3BucketModel, ISurveyDecedentAssetsModel, ISurveyDecedentHeirModel, ISurveyInventoryClientDetail, ISurveyModel, ISurveyOpeningClientDetail, NewlyDiscoveredIncome, ReceiptData } from './model/api.interface';
import { GET_OPENING_SURVEY, Get_ACCOUNTING, Get_MATTER_BY_ID_FETCH, Get_S3_BUCKET_CONFIGURATION_FETCH, Get_SURVEY_LINK_BY_ID_FETCH, Get_TENANT_DETAILS_BY_ID_FETCH } from './graphQL/queries';
import { ActivatedRoute } from '@angular/router';
import { ACCOUNTING_QUESTION_COUNT_KEYS, IGNORED_QUESTION_FOR_INVENTORY, IGNORED_QUESTION_FOR_OPENING, INVENTORY_QUESTION_COUNT_KEYS, OPENING_QUESTION_COUNT_KEYS, SurveyType } from './model/constant.config';
import { SurveyService } from './service/survey.service';
import { LoaderService } from './service/loader.service';
import { QuestionAttemptedService } from './service/question-attempted.service';
import { UrlEncryptionService } from './service/url-encryption.service';
import { ToastrService } from 'ngx-toastr';
import { SurveyEventService } from './service/survey-event.service';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'app-survey',
    templateUrl: './survey.component.html',
    styleUrls: ['./survey.component.scss'],
    encapsulation: ViewEncapsulation.None,
})

export class SurveyComponent implements OnInit, OnChanges {
    num: number;
    environmentName!: string;
    apiUrl!: string;
    isLoading: boolean = true
    isV2Url: boolean = false;
    stages: string = "";
    selectedStage: string = "";
    selectedTab: string = "";
    activeRoute = 'opening-privacy-policy';
    @Input() surveyTypeId = "";
    @Input() surveyId = "";
    @Input() matterId = "";
    @Input() fromLawFirmApp: boolean = false;
    @Input() isFromUI: boolean = true;
    @Input() tenantId = "";
    @Input() tenantName = "";
    @Input() apiUrlFromLawFirm: string = "";
    @Input() isFromLawFirm: boolean = false;

    @Input() manualLogin: boolean = false;
    @Input() isReadOnlyMode: boolean = false;

    isCaliforniaSurvey: boolean = false;


    public activeStep = 0;

    public steps = [
        {
            name: 'Privacy Policy',
            questionFrom: 1,
            questionTo: 0,
            isCompleted: false,
            status: 0,
            visible: true,
            stepNo: 0,
            isAttempted: false
        },
        {
            name: 'Client Information',
            questionFrom: 4,
            questionTo: 0,
            isCompleted: false,
            status: 0,
            visible: true,
            stepNo: 1,
            isAttempted: false
        },
        {
            name: "Decedent's Information",
            questionFrom: 2,
            questionTo: 0,
            isCompleted: false,
            status: 0,
            visible: true,
            stepNo: 2,
            isAttempted: false
        },
        {
            name: "Decedent's Assets",
            questionFrom: 12,
            questionTo: 0,
            isCompleted: false,
            status: 0,
            visible: true,
            stepNo: 3,
            isAttempted: false
        },
        {
            name: "Heirs (Next Of Kin)",
            questionFrom: 3,
            questionTo: 0,
            isCompleted: false,
            status: 0,
            visible: true,
            stepNo: 4,
            isAttempted: false
        },
        {
            name: "Documents",
            questionFrom: 2,
            questionTo: 0,
            isCompleted: false,
            status: 0,
            visible: true,
            stepNo: 5,
            isAttempted: false
        },
        {
            name: "User Interview",
            questionFrom: 10,
            questionTo: 0,
            isCompleted: false,
            status: 0,
            visible: true,
            stepNo: 6,
            isAttempted: false
        },

    ]

    public decendentAssetsTitle = "Decedent's Assets";
    public decedentHeirsTitle = "Heirs (Next Of Kin)";
    public surveyModel = new ISurveyModel();
    public inventorySurveyModel = new IInventorySurveyModel();
    public matterModel = new IMatterModel();
    public surveyType: typeof SurveyType = SurveyType;
    public s3BucketModel = new IS3BucketModel();
    public accountingSurveyModel = new AccountingSurvey();
    questionList: any;
    questionList2: any;
    constructor(private route: ActivatedRoute, private surveyService: SurveyService, private loader: LoaderService, private _encrption: UrlEncryptionService, private _questionAttempted: QuestionAttemptedService, private cdr: ChangeDetectorRef, private toastr: ToastrService, private http: HttpClient, private surveyEventService: SurveyEventService) {
        this.num = 0;
        this.isCaliforniaSurvey = false;
    }

    /**
     * Check if the current URL contains 'v2' and store the result in isV2Url variable
     */
    checkV2InUrl(): void {
        const currentUrl = window.location.href;
        this.isV2Url = currentUrl.toLowerCase().includes('v2');
    }

    ngOnInit(): void {
        // Listen for events from the host app
        window.addEventListener('surveyEvent', (event: any) => {
            console.log('Received event in remote app:', event.detail);
            // Handle events from the host app if needed
        });
        // Check if URL contains v2
        this.checkV2InUrl();


        // this.http.get<any>('assets/question-california.json').subscribe(data => {
        //     this.questionList = data;
        //     this.stages = this.questionList.stages;
        //     this.selectedStage = this.stages[0];
        //     this.selectedTab = 'Heir';
        // });
        // this.http.get<any>('assets/question-california2.json').subscribe(data => {
        //     this.questionList2 = data;
        //     this.stages = this.questionList2.stages;
        //     this.selectedStage = this.stages[0];
        //     this.selectedTab = 'Heir';
        // });


        const url = localStorage.getItem('apiGatewayUrl');
        if (this.tenantId != null && this.tenantId != "") {
            localStorage.setItem('tenantId', this.tenantId);
        }
        this.activeRoute = localStorage.getItem('activeNestedItem') || 'opening-privacy-policy';
        this.apiUrl = url!;

        localStorage.setItem("isFromUI", this.fromLawFirmApp.toString());
        if (this.fromLawFirmApp == null || this.fromLawFirmApp == undefined || !this.fromLawFirmApp) {
            this.getSurveyData();
        }
        else {
            if (this.apiUrlFromLawFirm != "") {
                localStorage.setItem('apiGatewayUrl', this.apiUrlFromLawFirm);
                this.apiUrl = this.apiUrlFromLawFirm;
            }
            const teantId = localStorage.getItem('tenantId');
            this.tenantId = teantId!;

            this.getTenantDetails(this.tenantId);

            if (SurveyType.Opening == this.surveyTypeId || SurveyType.Inventory == this.surveyTypeId || SurveyType.Accounting == this.surveyTypeId || SurveyType.newlyDiscoveredAssets == this.surveyTypeId || SurveyType.assetTransferring == this.surveyTypeId) {
                this.getOpeningSurveyByFetch();
            }
            window.addEventListener('surveyMenuChanged', (event: Event) => {
                const customEvent = event as CustomEvent;
                this.activeRoute = customEvent.detail.selectedMenu;
            });
            if (!this.isFromLawFirm) {
                this.route.queryParams.subscribe((params) => {
                    this.tenantName = params['tenantName'];
                    this.manualLogin = params['manualLogin'];
                    localStorage.setItem('manualLogin', this.manualLogin.toString())
                    localStorage.setItem('tenantName', this.tenantName)
                });
            }
        }
    }
    // ==================
    // Lifecycle Hooks
    // =================
    ngOnDestroy() {
        window.removeEventListener('surveyEvent', () => { });
    }
    onNavigateToNext(event: any) {
        this.activeRoute = event;
    }
    ngAfterViewInit(): void {
        this.loader.loading.subscribe((res: any) => {
            this.isLoading = res;
            this.cdr.detectChanges();
        });
    }
    stepperStepsChanges() {
        if (SurveyType.Inventory == this.surveyTypeId) {
            this.steps = [
                {
                    name: 'Privacy Policy',
                    questionFrom: 1,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 0,
                    isAttempted: false
                },
                {
                    name: 'Client Information',
                    questionFrom: 4,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 1,
                    isAttempted: false
                },
                {
                    name: "Additional Assets",
                    questionFrom: 9,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 2,
                    isAttempted: false
                },
                {
                    name: "Decedent Debt",
                    questionFrom: 14,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 3,
                    isAttempted: false
                },
                {
                    name: "Documents",
                    questionFrom: 9,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 4,
                    isAttempted: false
                },
                {
                    name: "User Interview",
                    questionFrom: 21,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 5,
                    isAttempted: false


                },
            ]
        }

        if (SurveyType.Accounting == this.surveyTypeId) {
            this.steps = [
                {
                    name: 'Privacy Policy',
                    questionFrom: 1,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 0,
                    isAttempted: false
                },
                {
                    name: 'Client Information',
                    questionFrom: 4,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 1,
                    isAttempted: false
                },
                {
                    name: "Documents",
                    questionFrom: 4,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 2,
                    isAttempted: false
                },
                {
                    name: "Receipts",
                    questionFrom: 14,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 3,
                    isAttempted: false
                },
                {
                    name: "Disbursement",
                    questionFrom: 9,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 4,
                    isAttempted: false
                },
                {
                    name: "User Interview",
                    questionFrom: 21,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 5,
                    isAttempted: false
                },
            ]
        }


        if (SurveyType.newlyDiscoveredAssets == this.surveyTypeId) {
            this.steps = [
                {
                    name: 'Privacy Policy',
                    questionFrom: 1,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 0,
                    isAttempted: false
                },
                {
                    name: 'Client Information',
                    questionFrom: 4,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 1,
                    isAttempted: false
                },
                {
                    name: 'Newly Discovered Assets',
                    questionFrom: 4,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 2,
                    isAttempted: false
                },
            ]
        }



        if (SurveyType.assetTransferring == this.surveyTypeId) {
            this.steps = [
                {
                    name: 'Asset Listing',
                    questionFrom: 0,
                    questionTo: 0,
                    isCompleted: false,
                    status: 1,
                    visible: true,
                    stepNo: 0,
                    isAttempted: false
                },
                {
                    name: 'User Interview',
                    questionFrom: 0,
                    questionTo: 0,
                    isCompleted: false,
                    status: 0,
                    visible: true,
                    stepNo: 1,
                    isAttempted: false
                },
            ]
        }
    }
    ngOnChanges(changes: SimpleChanges): void {
        if (changes) {

            if (SurveyType.Inventory == this.surveyTypeId) {
                this.steps = [
                    {
                        name: 'Privacy Policy',
                        questionFrom: 1,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 0,
                        isAttempted: false
                    },
                    {
                        name: 'Client Information',
                        questionFrom: 4,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 1,
                        isAttempted: false
                    },
                    {
                        name: "Additional Assets",
                        questionFrom: 9,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 2,
                        isAttempted: false
                    },
                    {
                        name: "Decedent Debt",
                        questionFrom: 14,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 3,
                        isAttempted: false
                    },
                    {
                        name: "Documents",
                        questionFrom: 9,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 4,
                        isAttempted: false
                    },
                    {
                        name: "User Interview",
                        questionFrom: 21,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 5,
                        isAttempted: false


                    },
                ]
            }

            if (SurveyType.Accounting == this.surveyTypeId) {
                this.steps = [
                    {
                        name: 'Privacy Policy',
                        questionFrom: 1,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 0,
                        isAttempted: false
                    },
                    {
                        name: 'Client Information',
                        questionFrom: 4,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 1,
                        isAttempted: false
                    },
                    {
                        name: "Documents",
                        questionFrom: 4,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 2,
                        isAttempted: false
                    },
                    {
                        name: "Receipts",
                        questionFrom: 14,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 3,
                        isAttempted: false
                    },
                    {
                        name: "Disbursement",
                        questionFrom: 9,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 4,
                        isAttempted: false
                    },
                    {
                        name: "User Interview",
                        questionFrom: 21,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 5,
                        isAttempted: false
                    },
                ]
            }


            if (SurveyType.newlyDiscoveredAssets == this.surveyTypeId) {
                this.steps = [
                    {
                        name: 'Privacy Policy',
                        questionFrom: 1,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 0,
                        isAttempted: false
                    },
                    {
                        name: 'Client Information',
                        questionFrom: 4,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 1,
                        isAttempted: false
                    },
                    {
                        name: 'Newly Discovered Assets',
                        questionFrom: 4,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 2,
                        isAttempted: false
                    },
                ]
            }



            if (SurveyType.assetTransferring == this.surveyTypeId) {
                this.steps = [
                    {
                        name: 'Asset Listing',
                        questionFrom: 0,
                        questionTo: 0,
                        isCompleted: false,
                        status: 1,
                        visible: true,
                        stepNo: 0,
                        isAttempted: false
                    },
                    {
                        name: 'User Interview',
                        questionFrom: 0,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 1,
                        isAttempted: false
                    },
                ]
            }
        }
    }
    stepCompletion(num: number): void {
        //const isStepCompleted = Number(localStorage.getItem("isStepCompleted"));
        //this.steps[num].status = isStepCompleted;
        //if (SurveyType.Opening == this.surveyTypeId) {
        //    this.countForOpeningAttempted();
        //}
    }
    goToNextStepFromStep(num: number): void {
        if (SurveyType.assetTransferring == this.surveyTypeId) {
            return;
        }
        this.steps.forEach(x => {
            if (x.status == 1) {
                x.status = 0;
            }
        })
        //if (!this.isCaliforniaSurvey) {
        //    this.steps[num].status = 1;
        //}

        window.scroll({
            top: 0,
            left: 0,
            behavior: 'smooth'
        });


        //this.num = num;
        this.activeStep = num;
        //this.steps[num].status = 1;
        //if (SurveyType.Opening == this.surveyTypeId) {
        //    this.countForOpeningAttempted2(num);
        //}
        //if (SurveyType.Inventory == this.surveyTypeId) {
        //    this.countForInventoryAttempted2(num);
        //}
        //if (SurveyType.Accounting == this.surveyTypeId) {
        //    this.getAccountingSurveyUserInterviewByFetch();
        //    this.countForAccountingAttempted2(num);
        //}
        //if (SurveyType.newlyDiscoveredAssets == this.surveyTypeId) {
        //    this.countForNewlyDiscoveredAttempted2(num);
        //}
    }
    goToNextStep(num: number): void {
        this.activeStep = num;
        // Emit next event when moving to the next step
        const decedentHeir = this.matterModel.openingSurvey.decedentHeir
        const openingClientDetails = this.matterModel.openingSurvey.openingClientDetails
        this.surveyEventService.next({
            currentStep: this.activeStep,
            surveyType: this.surveyTypeId,
            surveyId: this.surveyId,
            matterId: this.matterId,
            didNotLeaveWill: openingClientDetails.didNotLeaveWill,
            spouseExistAndAlive: decedentHeir?.isMarried && !decedentHeir?.spouseDetails[0]?.isDeceased
        });

        window.scroll({
            top: 0,
            left: 0,
            behavior: 'smooth'
        });

        if (SurveyType.Opening == this.surveyTypeId) {
            this.countForOpeningAttempted2(num);
        }
        if (SurveyType.Inventory == this.surveyTypeId) {
            this.countForInventoryAttempted2(num);
        }
        if (SurveyType.Accounting == this.surveyTypeId) {
            this.getAccountingSurveyUserInterviewByFetch();
            this.countForAccountingAttempted2(num);
        }
        if (SurveyType.newlyDiscoveredAssets == this.surveyTypeId) {
            this.countForNewlyDiscoveredAttempted2(num);
        }
        this.activeStep = num;
        this.num = num;
        this.cdr.detectChanges();
    }
    checkCurrentStep(num: number): void {
        this.steps[num].status = 1;
    }
    // ==================
    // Fetch Opening Survey by Matter ID
    // ==================
    async getOpeningSurveyByFetch() {
        this.loader.setLoading(true);
        const matterIdSplitted = this.matterId.split("_");
        if (this.apiUrl == null) {
            window.location.reload();
        } else {
            this.loader.setLoading(true);
        }

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this.tenantId
                },
                body: JSON.stringify({
                    query: Get_MATTER_BY_ID_FETCH,
                    variables: {
                        id: matterIdSplitted[1],
                    },
                })
            });

            const rsponseBody = await response.json();
            if (!response.ok || !rsponseBody.data) {
                throw new Error('Something went wrong');
            }

            this.matterModel = rsponseBody.data.mattersById;
            localStorage.setItem("stage", this.matterModel.stage.toString());
            localStorage.setItem("isFromLawFirm", this.isFromLawFirm.toString());
            localStorage.setItem("surveyTypeId", this.surveyTypeId.toString());
            localStorage.setItem("courtName", this.matterModel.courtName.toString());

            if (this.matterModel.openingSurvey.isTermAndConditionAccepted == null) {
                this.matterModel.openingSurvey.isTermAndConditionAccepted = false;
            }
            if (this.matterModel?.courtName?.trimStart().trimEnd().toLowerCase() === "san diego county's superior court" && SurveyType.Opening == this.surveyTypeId) {
                this.steps = [];

                this.activeStep = 7;
                this.surveyModel.isTermAndConditionAccepted = true;
                this.steps.push(
                    {
                        name: 'Privacy Policy',
                        questionFrom: 1,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 0,
                        isAttempted: false
                    },
                    {
                        name: "California Interview",
                        questionFrom: 0,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 7,
                        isAttempted: false
                    },
                    {
                        name: "California Interview V2",
                        questionFrom: 0,
                        questionTo: 0,
                        isCompleted: false,
                        status: 0,
                        visible: true,
                        stepNo: 8,
                        isAttempted: false
                    })
            }


            if (SurveyType.Opening == this.surveyTypeId) {

                if (this.matterModel.openingSurvey.isTermAndConditionAccepted) {
                    this.steps[0].isCompleted = true;
                    localStorage.setItem("isStepCompleted", "2");
                    this.countForOpeningAttempted2(1);
                }
                else {
                    localStorage.setItem("isStepCompleted", "1");
                    this.steps[0].isCompleted = false;
                    this.countForOpeningAttempted();

                }
            }
            else if (SurveyType.Inventory == this.surveyTypeId) {
                if (this.matterModel.openingSurvey.isTermAndConditionAccepted) {
                    this.steps[0].isCompleted = true;
                    localStorage.setItem("isStepCompleted", "2");
                    this.countForInventoryAttempted2(1);
                }
                else {
                    localStorage.setItem("isStepCompleted", "1");
                    this.steps[0].isCompleted = false;
                    this.countForInventoryAttempted();

                }

            }
            else if (SurveyType.newlyDiscoveredAssets == this.surveyTypeId) {

                if (this.matterModel.openingSurvey.isTermAndConditionAccepted) {
                    this.steps[0].isCompleted = true;
                    localStorage.setItem("isStepCompleted", "2");
                    this.countForNewlyDiscoveredAttempted2(1);
                }
                else {
                    localStorage.setItem("isStepCompleted", "1");
                    this.steps[0].isCompleted = false;
                    this.countForNewlyDiscoveredAttempted();
                }
            }

            // else if (SurveyType.Accounting == this.surveyTypeId) {
            //     if (this.matterModel.accountingSurvey.isTermAndConditionAccepted) {
            //         this.steps[0].isCompleted = true;
            //         localStorage.setItem("isStepCompleted", "2");
            //         this.countForAccountingAttempted2(1);
            //     }
            //     else {
            //         localStorage.setItem("isStepCompleted", "1");
            //         this.steps[0].isCompleted = false;
            //         this.countForAccountingAttempted();

            //     }
            // }


            if (this.matterModel.matterName != undefined) {
                localStorage.setItem('matterName', this.matterModel.matterName?.replace(/\s/g, "").toString());
                localStorage.setItem('matterName2', this.matterModel.matterName.toString());
            }


            // Opening Survey
            this.surveyModel             = this.matterModel.openingSurvey;
            this.inventorySurveyModel    = this.matterModel.inventorySurvey;
            this.accountingSurveyModel   = this.matterModel.accountingSurvey;
            
            // Set Document Key for Surveys
            this.surveyModel.documentKey           = this.matterId;
            this.inventorySurveyModel.documentKey  = this.matterId;
            this.accountingSurveyModel.documentKey = this.matterId;


            this.loader.setLoading(false);
            // Fetch Opening Survey Assets and remaining data / variables for opening survey and inventory survey
            this.getOpeningSurveyAssets();
            // Fetch S3 Bucket Configuration
            this.getS3BucketConfigurationFetch();
            // Fetch Accounting Survey User Interview
            this.getAccountingSurveyUserInterviewByFetchForOninit();

            

            return rsponseBody.data;
        } catch (error) {
            // console.log(error);
        } finally {
            this.loader.setLoading(false);
        }
    }
    async getOpeningSurveyAssets() {
        const matterIdSplitted = this.matterId.split("_");
        if (this.apiUrl == null) {
            window.location.reload();
        }
        else {
            this.loader.setLoadingData(true);
        }
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId
            },
            body: JSON.stringify({
                query: GET_OPENING_SURVEY,
                variables: {
                    id: matterIdSplitted[1],
                },
            })
        })
        const rsponseBody = await response.json();
        
        if (rsponseBody.data.mattersById != null && rsponseBody.data.mattersById.openingSurvey != null && rsponseBody.data.mattersById.openingSurvey.decedentAssets != null) {
            this.surveyModel.decedentAssets       = rsponseBody.data.mattersById.openingSurvey.decedentAssets;
            this.surveyModel.openingClientDetails = rsponseBody.data.mattersById.openingSurvey.openingClientDetails;

            // Inventory Survey - Inventory Client Details
            // we are fetching addiotional bonds data from opening survey api response and merging it into inventory survey model
            if (rsponseBody.data.mattersById?.inventorySurvey?.inventoryClientDetails) {
                const inventoryData = rsponseBody.data.mattersById.inventorySurvey.inventoryClientDetails;
                if (inventoryData.applicantOffersAttachedBondList) {
                    this.inventorySurveyModel.inventoryClientDetails.applicantOffersAttachedBondList = inventoryData.applicantOffersAttachedBondList;
                }
                if (inventoryData.doesApplicantOfferAttachedBondInAmountOfAuto !== undefined) {
                    this.inventorySurveyModel.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfAuto = inventoryData.doesApplicantOfferAttachedBondInAmountOfAuto;
                }
                if (inventoryData.doesApplicantOfferAttachedBondInAmountOfDefault !== undefined) {
                    this.inventorySurveyModel.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfDefault = inventoryData.doesApplicantOfferAttachedBondInAmountOfDefault;
                }
                if (inventoryData.doesApplicantOfferAttachedBondInAmountOfManual !== undefined) {
                    this.inventorySurveyModel.inventoryClientDetails.doesApplicantOfferAttachedBondInAmountOfManual = inventoryData.doesApplicantOfferAttachedBondInAmountOfManual;
                }
            }

            console.log(" Parent C this.surveyModel - survey.component",  this.surveyModel);
            // console.log(" Parent C this.inventorySurveyModel - survey.component",  this.inventorySurveyModel);

            this.loader.setLoadingData(false);
        }
        else {
            this.loader.setLoadingData(false);
        }
        return rsponseBody.data;
    }
    async getS3BucketConfigurationFetch() {
        const env = this.getEnvironment();

        if (this.environmentName == "Development" || this.environmentName == "STAGE" || this.environmentName == "QA") {
            this.environmentName = "QA"
        }
        else {
            this.environmentName = "PROD"
        }
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this.tenantId
            },
            body: JSON.stringify({
                query: Get_S3_BUCKET_CONFIGURATION_FETCH,
                variables: {
                    environment: env,
                },
            })
        })
        const rsponseBody = await response.json();
        if (rsponseBody.data.s3BucketConfigList != null && rsponseBody.data.s3BucketConfigList.length > 0) {
            this.s3BucketModel = rsponseBody.data.s3BucketConfigList[0] as IS3BucketModel;
            this.s3BucketModel.accessKeyID = this._encrption.DecryptURL(this.s3BucketModel.accessKeyID);
            this.s3BucketModel.secretAccessKey = this._encrption.DecryptURL(this.s3BucketModel.secretAccessKey);
        }
        return rsponseBody.data;
    }
    // ==================
    // Other;s Functions to check step attempted status
    // ==================
    checkForAccoutningAttempted() {

        let isFullyAttempted = this._questionAttempted.checkForContactInformation(this.matterModel.openingSurvey.decedentContactInformation);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(1);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(1);
        }

        isFullyAttempted = this._questionAttempted.checkForNewDiscoveredAssetsContactInformation(this.matterModel.accountingSurvey.newlyDiscoveredIncomes);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(2);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(2);
        }


        isFullyAttempted = this._questionAttempted.checkForReceiptsInformation(this.matterModel.accountingSurvey.receipts);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(3);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(3);
        }

        isFullyAttempted = this._questionAttempted.checkForDisbursementContactInformation(this.matterModel.accountingSurvey.disbursements);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(4);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(4);
        }


        isFullyAttempted = this._questionAttempted.checkForUserInterviewInformation(this.matterModel.accountingSurvey.userInterview);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(5);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(5);
        }

    }
    checkForInventoryAttempted() {
        const inventorySurvey = this.matterModel.inventorySurvey;
        let isFullyAttempted = this._questionAttempted.checkForContactInformation(this.matterModel.openingSurvey.decedentContactInformation);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(1);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(1);
        }

        isFullyAttempted = this._questionAttempted.checkForDecedentAdditionalAssetInformation(inventorySurvey.additionalAsset);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(2);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(2);
        }

        isFullyAttempted = this._questionAttempted.checkForDescendentDebtInformation(inventorySurvey.decedentDept);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(3);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(3);
        }

        isFullyAttempted = this._questionAttempted.checkForDecedentDocument(inventorySurvey.documents);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(4);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(4);
        }
    }
    checkForOpeningAttempted() {
        const openingSurvey = this.matterModel.openingSurvey;
        let isFullyAttempted = this._questionAttempted.checkForContactInformation(openingSurvey.decedentContactInformation);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(1);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(1);
        }


        isFullyAttempted = this._questionAttempted.checkForDecedentInformation(openingSurvey.decedentInformation);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(2);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(2);
        }
        isFullyAttempted = this._questionAttempted.checkForDecedentAssetInformation(openingSurvey.decedentAssets);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(4);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(4);
        }

        isFullyAttempted = this._questionAttempted.checkForDecedentHeirInformation(openingSurvey.decedentHeir);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(5);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(5);
        }
        isFullyAttempted = this._questionAttempted.checkForDecedentDocument(openingSurvey.documents);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(6);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(6);
        }
    }
    countForOpeningAttempted2(num: number) {
        const openingSurvey = this.matterModel.openingSurvey;

        this.steps[0].questionTo = openingSurvey.isTermAndConditionAccepted ? 1 : 0;
        this.steps[1].questionTo = this._questionAttempted.countForContactInformation(openingSurvey.decedentContactInformation);
        this.steps[2].questionTo = this._questionAttempted.countForDecedentInformation(openingSurvey.decedentInformation);
        this.steps[3].questionTo = this._questionAttempted.countForDecedentAssetInformation(openingSurvey.decedentAssets, openingSurvey.openingClientDetails);
        this.steps[4].questionTo = this._questionAttempted.countForDecedentHeirInformation(openingSurvey.decedentHeir);
        this.steps[5].questionTo = this._questionAttempted.countForDocumentInformation(openingSurvey.documents);
        // this.steps[6].questionTo = this._questionAttempted.countForOpeningUserInformation(openingSurvey.openingClientDetails);


        this.steps[0].questionFrom = 1;
        this.steps[1].questionFrom = 5;
        this.steps[2].questionFrom = 2;
        this.steps[3].questionFrom = this._questionAttempted.totalCountForDecedentAssetInformation(new ISurveyDecedentAssetsModel());
        this.steps[4].questionFrom = this._questionAttempted.totalCountForDecedentHeirInformation(new ISurveyDecedentHeirModel(), openingSurvey.decedentHeir);
        this.steps[5].questionFrom = 2;
        // this.steps[6].questionFrom = this._questionAttempted.totalCountForOpeningUserInformation(new ISurveyOpeningClientDetail());


        if (openingSurvey.openingClientDetails.didNotLeaveWill) {
            this.steps[6].questionFrom = 16;
            this.steps[6].questionTo = this._questionAttempted.countAttemptedFromWhitelist(openingSurvey.openingClientDetails, OPENING_QUESTION_COUNT_KEYS);
        } else {
            this.steps[6].questionFrom = 10;
            this.steps[6].questionTo = this._questionAttempted.countAttemptedFromWhitelist(openingSurvey.openingClientDetails, OPENING_QUESTION_COUNT_KEYS, IGNORED_QUESTION_FOR_OPENING);
        }


        if (this.steps[0].questionTo == this.steps[0].questionFrom) {
            this.steps[0].status = 2;
        }
        else {
            this.steps[0].status = 1;
        }
        if (this.steps[0].questionTo < this.steps[0].questionFrom) {
            this.steps[0].status = 0;
        }


        if (this.steps[6].questionTo == this.steps[6].questionFrom) {
            this.steps[6].status = 2;
        }
        else {
            this.steps[6].status = 1;
        }
        if (this.steps[6].questionTo < this.steps[6].questionFrom) {
            this.steps[6].status = 0;
        }


        if (this.steps[1].questionTo == this.steps[1].questionFrom) {
            this.steps[1].status = 2;
        }
        else {
            this.steps[1].status = 1;
        }
        if (this.steps[1].questionTo < this.steps[1].questionFrom) {
            this.steps[1].status = 0;
        }


        if (this.steps[2].questionTo == this.steps[2].questionFrom) {
            this.steps[2].status = 2;
        }
        else {
            this.steps[2].status = 1;
        }
        if (this.steps[2].questionTo < this.steps[2].questionFrom) {
            this.steps[2].status = 0;
        }


        if (this.steps[3].questionTo == this.steps[3].questionFrom) {
            this.steps[3].status = 2;
        }
        else {
            this.steps[3].status = 1;
        }
        if (this.steps[3].questionTo < this.steps[3].questionFrom) {
            this.steps[3].status = 0;
        }

        if (this.steps[4].questionTo == this.steps[4].questionFrom) {
            this.steps[4].status = 2;
        }
        else {
            this.steps[4].status = 1;
        }
        if (this.steps[4].questionTo < this.steps[4].questionFrom) {
            this.steps[4].status = 0;
        }


        if (this.steps[5].questionTo == this.steps[5].questionFrom) {
            this.steps[5].status = 2;
        }
        else {
            this.steps[5].status = 1;
        }

        if (this.steps[5].questionTo < this.steps[5].questionFrom) {
            this.steps[5].status = 0;
        }

        if (this.steps[num] != undefined) {
            this.steps[num].status = 1;
        }

        if (this.steps[6].questionTo == this.steps[6].questionFrom) {
            this.steps[6].status = 2;
        }
        else {
            this.steps[6].status = 1;
        }
        if (this.steps[6].questionTo < this.steps[6].questionFrom) {
            this.steps[6].status = 0;
        }



    }
    countForOpeningAttempted() {
        const openingSurvey = this.matterModel.openingSurvey;

        this.steps[0].questionTo = openingSurvey.isTermAndConditionAccepted ? 1 : 0;
        this.steps[1].questionTo = this._questionAttempted.countForContactInformation(openingSurvey.decedentContactInformation);
        this.steps[2].questionTo = this._questionAttempted.countForDecedentInformation(openingSurvey.decedentInformation);
        this.steps[3].questionTo = this._questionAttempted.countForDecedentAssetInformation(openingSurvey.decedentAssets, openingSurvey.openingClientDetails);
        this.steps[4].questionTo = this._questionAttempted.countForDecedentHeirInformation(openingSurvey.decedentHeir);
        this.steps[5].questionTo = this._questionAttempted.countForDocumentInformation(openingSurvey.documents);
        // this.steps[6].questionTo = this._questionAttempted.countForOpeningUserInformation(openingSurvey.openingClientDetails);


        this.steps[0].questionFrom = 1;
        this.steps[1].questionFrom = 5;
        this.steps[2].questionFrom = 1;
        this.steps[3].questionFrom = this._questionAttempted.totalCountForDecedentAssetInformation(new ISurveyDecedentAssetsModel());
        this.steps[4].questionFrom = this._questionAttempted.totalCountForDecedentHeirInformation(new ISurveyDecedentHeirModel(), openingSurvey.decedentHeir);
        this.steps[5].questionFrom = 2;
        // this.steps[6].questionFrom = this._questionAttempted.totalCountForOpeningUserInformation(new ISurveyOpeningClientDetail());


        if (openingSurvey.openingClientDetails.didNotLeaveWill) {
            this.steps[6].questionFrom = 16;
            this.steps[6].questionTo = this._questionAttempted.countAttemptedFromWhitelist(openingSurvey.openingClientDetails, OPENING_QUESTION_COUNT_KEYS);
        } else {
            this.steps[6].questionFrom = 10;
            this.steps[6].questionTo = this._questionAttempted.countAttemptedFromWhitelist(openingSurvey.openingClientDetails, OPENING_QUESTION_COUNT_KEYS, IGNORED_QUESTION_FOR_OPENING);
        }

        if (this.steps[0].questionTo == this.steps[0].questionFrom) {
            this.steps[0].status = 2;
        }
        else {
            this.steps[0].status = 1;
        }
        if (this.steps[0].questionTo == 0) {
            this.steps[0].status = 0;
        }
        if (this.steps[6].questionTo == this.steps[6].questionFrom) {
            this.steps[6].status = 2;
        }
        else {
            this.steps[6].status = 1;
        }

        if (this.steps[6].questionTo < this.steps[6].questionFrom) {
            this.steps[6].status = 0;
        }

        if (this.steps[1].questionTo == this.steps[1].questionFrom) {
            this.steps[1].status = 2;
        }
        else {
            this.steps[1].status = 1;
        }

        if (this.steps[1].questionTo < this.steps[1].questionFrom) {
            this.steps[1].status = 0;
        }

        if (this.steps[2].questionTo == this.steps[2].questionFrom) {
            this.steps[2].status = 2;
        }
        else {
            this.steps[2].status = 1;
        }
        if (this.steps[2].questionTo < this.steps[2].questionFrom) {
            this.steps[2].status = 0;
        }


        if (this.steps[3].questionTo == this.steps[3].questionFrom) {
            this.steps[3].status = 2;
        }
        else {
            this.steps[3].status = 1;
        }

        if (this.steps[3].questionTo < this.steps[3].questionFrom) {
            this.steps[3].status = 0;
        }

        if (this.steps[4].questionTo == this.steps[4].questionFrom) {
            this.steps[4].status = 2;
        }
        else {
            this.steps[4].status = 1;
        }
        if (this.steps[4].questionTo < this.steps[4].questionFrom) {
            this.steps[4].status = 0;
        }

        if (this.steps[5].questionTo == this.steps[5].questionFrom) {
            this.steps[5].status = 2;
        }
        else {
            this.steps[5].status = 1;
        }
        if (this.steps[5].questionTo < this.steps[5].questionFrom) {
            this.steps[5].status = 0;
        }


        if (this.steps[6].questionTo == this.steps[6].questionFrom) {
            this.steps[6].status = 2;
        }
        else {
            this.steps[6].status = 1;
        }
        if (this.steps[6].questionTo < this.steps[6].questionFrom) {
            this.steps[6].status = 0;
        }

        if (openingSurvey.openingClientDetails.didNotLeaveWill) {
            this.steps[6].questionFrom = 16;
            this.steps[6].questionTo = this._questionAttempted.countAttemptedFromWhitelist(openingSurvey.openingClientDetails, OPENING_QUESTION_COUNT_KEYS);
        } else {
            this.steps[6].questionFrom = 10;
            this.steps[6].questionTo = this._questionAttempted.countAttemptedFromWhitelist(openingSurvey.openingClientDetails, OPENING_QUESTION_COUNT_KEYS, IGNORED_QUESTION_FOR_OPENING);
        }
    }
    checkForNewlyDiscoveredAttempted() {
        const inventorySurvey = this.matterModel.inventorySurvey;
        let isFullyAttempted = this._questionAttempted.checkForContactInformation(this.matterModel.openingSurvey.decedentContactInformation);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(1);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(1);
        }

        isFullyAttempted = this._questionAttempted.checkForDecedentAdditionalAssetInformation(inventorySurvey.additionalAsset);
        if (isFullyAttempted) {
            localStorage.setItem("isStepCompleted", "2");
            this.stepCompletion(2);
        }
        else {
            localStorage.setItem("isStepCompleted", "0");
            this.stepCompletion(2);
        }
    }
    async getAccountingSurveyUserInterviewByFetch() {

        const matterIdSplitted = this.matterId.split("_");
        if (this.apiUrl == null) {
            window.location.reload();
        }
        else {
            this.loader.setLoadingData(true);
        }
        if (this.apiUrl == null) {
            window.location.reload();
        }
        else {
            this.loader.setLoadingData(true);
        }
        if (matterIdSplitted != undefined) {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this.tenantId
                },
                body: JSON.stringify({
                    query: Get_ACCOUNTING,
                    variables: {
                        id: matterIdSplitted[1],
                    },
                })
            })
            const rsponseBody = await response.json();
            if (rsponseBody.data != null && rsponseBody.data.accountSurvey != null) {
                const accountingSurvey = rsponseBody.data.accountSurvey;
                this.matterModel.accountingSurvey = accountingSurvey;
                this.accountingSurveyModel = accountingSurvey;
                this.accountingSurveyModel.documentKey = this.matterId;
                if (this.matterModel.accountingSurvey.userInterview == null) {
                    this.matterModel.accountingSurvey.userInterview = new ASUserInterview();
                    this.matterModel.accountingSurvey.userInterview.isAccountProviouslyFilled = undefined;
                    this.matterModel.accountingSurvey.userInterview.hasBeginingBalance = undefined;
                    this.matterModel.accountingSurvey.userInterview.isRemainingBalanceInFiduciaryHandAuto = undefined;
                    this.matterModel.accountingSurvey.userInterview.anyReimbursementForCost = undefined;
                    this.matterModel.accountingSurvey.userInterview.anyBeneficiaryNameWhoseUnkonwAddress = undefined;
                    this.matterModel.accountingSurvey.userInterview.hasReviewAllClaimByTrustee = undefined;
                    this.matterModel.accountingSurvey.userInterview.fiduciaryHasReviewedTheDocketOfCase = undefined;
                }
                if (accountingSurvey.documents.length > 0) {
                    this.matterModel.accountingSurvey.documents = accountingSurvey.documents;
                    this.accountingSurveyModel.documents = accountingSurvey.documents;
                }
                this.loader.setLoadingData(false);

                this.countForAccountingAttempted2(this.num);

            }
        }

    }
    async getAccountingSurveyUserInterviewByFetchForOninit() {

        const matterIdSplitted = this.matterId.split("_");
        if (this.apiUrl == null) {
            window.location.reload();
        }
        else {
            this.loader.setLoadingData(true);
        }
        if (this.apiUrl == null) {
            window.location.reload();
        }
        else {
            this.loader.setLoadingData(true);
        }
        if (matterIdSplitted != undefined) {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this.tenantId
                },
                body: JSON.stringify({
                    query: Get_ACCOUNTING,
                    variables: {
                        id: matterIdSplitted[1],
                    },
                })
            })
            const rsponseBody = await response.json();
            if (rsponseBody.data != null && rsponseBody.data.accountSurvey != null) {
                const accountingSurvey = rsponseBody.data.accountSurvey;
                this.matterModel.accountingSurvey = accountingSurvey;
                this.accountingSurveyModel = accountingSurvey;
                this.accountingSurveyModel.documentKey = this.matterId;
                if (this.matterModel.accountingSurvey.userInterview == null) {
                    this.matterModel.accountingSurvey.userInterview = new ASUserInterview();
                    this.matterModel.accountingSurvey.userInterview.isAccountProviouslyFilled = undefined;
                    this.matterModel.accountingSurvey.userInterview.hasBeginingBalance = undefined;
                    this.matterModel.accountingSurvey.userInterview.isRemainingBalanceInFiduciaryHandAuto = undefined;
                    this.matterModel.accountingSurvey.userInterview.anyReimbursementForCost = undefined;
                    this.matterModel.accountingSurvey.userInterview.anyBeneficiaryNameWhoseUnkonwAddress = undefined;
                    this.matterModel.accountingSurvey.userInterview.hasReviewAllClaimByTrustee = undefined;
                    this.matterModel.accountingSurvey.userInterview.fiduciaryHasReviewedTheDocketOfCase = undefined;
                }
                if (accountingSurvey.documents.length > 0) {
                    this.matterModel.accountingSurvey.documents = accountingSurvey.documents;
                    this.accountingSurveyModel.documents = accountingSurvey.documents;
                }
                this.loader.setLoadingData(false);


            }
        }

    }
    public getEnvironment(): string {


        switch (location.origin) {
            case 'http://localhost:5500': return 'QA';
            case 'http://localhost:5600': return 'QA';
            case 'https://qa-kps-client-survey.taazaahost.com': return 'QA';
            case 'https://qa-kps-lawfirm.taazaahost.com/': return 'QA';
            case 'https://qa-kps-lawfirm.taazaahost.com': return 'QA';
            case 'https://lawfirm.66.181.74.116.nip.io/': return 'QA';
            case 'https://lawfirm.66.181.74.116.nip.io': return 'QA';
            case 'https://client-survey.66.181.74.116.nip.io/': return 'STAGE';
            case 'https://client-survey.66.181.74.116.nip.io': return 'STAGE';
            case 'https://qa-kps-client-survey.taazaahost.com/': return 'QA';
            case 'https://survey.pkesq.com': return 'PROD';
            case 'https://survey.pkesq.com/': return 'PROD';
            case 'https://app.pkesq.com/': return 'PROD';
            case 'https://app.pkesq.com': return 'PROD';
            case 'https://kps-stage-client-survey.taazaahost.com/': return 'STAGE';
            case 'https://kps-stage-client-survey.taazaahost.com': return 'STAGE';

            case 'https://kps-client-survey.taazaahost.com': return 'QA';
            case 'https://kps-client-survey.taazaahost.com/': return 'QA';


            case 'https://kps-law-firm.taazaahost.com': return 'QA';
            case 'https://kps-law-firm.taazaahost.com/': return 'QA';

            case 'https://kps-stage-law-firm.taazaahost.com/': return 'STAGE';
            case 'https://kps-stage-law-firm.taazaahost.com': return 'STAGE';

            case 'https://kps-preprod-client-survey.taazaahost.com/': return 'PROD';
            case 'https://kps-preprod-client-survey.taazaahost.com': return 'PROD';

            case 'https://kps-preprod-law-firm.taazaahost.com': return 'PROD';
            case 'https://kps-preprod-law-firm.taazaahost.com/': return 'PROD';


            case 'https://kps-dev-law-firm.taazaahost.com/': return 'DEV';
            case 'https://kps-dev-law-firm.taazaahost.com': return 'DEV';

            case 'https://kps-dev-client-survey.taazaahost.com/': return 'DEV';
            case 'https://kps-dev-client-survey.taazaahost.com': return 'DEV';

            case 'https://app.snapformai.com/': return 'PROD';
            case 'https://app.snapformai.com': return 'PROD';

            case 'https://survey.snapformai.com/': return 'PROD';
            case 'https://survey.snapformai.com': return 'PROD';

            default: throw Error('Unexpected base URL');
        }
    }
    countForInventoryAttempted() {
        const inventorySurvey = this.matterModel.inventorySurvey;
        const openingSurvey = this.matterModel.openingSurvey;

        this.steps[0].questionTo = openingSurvey.isTermAndConditionAccepted ? 1 : 0;
        this.steps[1].questionTo = this._questionAttempted.countForContactInformation(openingSurvey.decedentContactInformation);
        this.steps[2].questionTo = this._questionAttempted.countForInventoryDecedentAssetInformation(openingSurvey.decedentAssets);
        this.steps[3].questionTo = this._questionAttempted.countForInventoryDecedentDebtInformation(inventorySurvey.decedentDept);
        this.steps[4].questionTo = this._questionAttempted.countForInventoryDocumentInformation(inventorySurvey.documents);
        if (this.matterModel.openingSurvey && this.matterModel.openingSurvey.decedentHeir && this.matterModel.openingSurvey.decedentHeir.isMarried && this.matterModel.openingSurvey.decedentHeir.spouseDetails.length > 0 && !this.matterModel.openingSurvey.decedentHeir.spouseDetails[0].isDeceased) {
            this.steps[5].questionTo = this._questionAttempted.countAttemptedFromWhitelist(inventorySurvey.inventoryClientDetails, INVENTORY_QUESTION_COUNT_KEYS);
        } else {
            this.steps[5].questionTo = this._questionAttempted.countAttemptedFromWhitelist(inventorySurvey.inventoryClientDetails, INVENTORY_QUESTION_COUNT_KEYS, IGNORED_QUESTION_FOR_INVENTORY);
        }

        this.steps[0].questionFrom = 1;
        this.steps[1].questionFrom = 5;
        this.steps[2].questionFrom = this._questionAttempted.totalCountForInventoryDecedentAssetInformation(new ISurveyDecedentAssetsModel());;
        this.steps[3].questionFrom = this._questionAttempted.totalCountForInventoryDecedentDebtInformation(new IInventorySurveyDecedentDeptModel());
        this.steps[4].questionFrom = 9;
        this.steps[5].questionFrom = this._questionAttempted.totalCountForInventoryUserInterviewInformation(new ISurveyInventoryClientDetail(), openingSurvey.decedentHeir);


        if (this.steps[0].questionTo == this.steps[0].questionFrom) {
            this.steps[0].status = 2;
        }
        else {
            this.steps[0].status = 1;
        }
        if (this.steps[0].questionTo < this.steps[0].questionFrom) {
            this.steps[0].status = 0;
        }


        if (this.steps[1].questionTo == this.steps[1].questionFrom) {
            this.steps[1].status = 2;
        }
        else {
            this.steps[1].status = 1;
        }

        if (this.steps[1].questionTo < this.steps[1].questionFrom) {
            this.steps[1].status = 0;
        }

        if (this.steps[2].questionTo == this.steps[2].questionFrom) {
            this.steps[2].status = 2;
        }
        else {
            this.steps[2].status = 1;
        }
        if (this.steps[2].questionTo < this.steps[2].questionFrom) {
            this.steps[2].status = 0;
        }


        if (this.steps[3].questionTo == this.steps[3].questionFrom) {
            this.steps[3].status = 2;
        }
        else {
            this.steps[3].status = 1;
        }

        if (this.steps[3].questionTo < this.steps[3].questionFrom) {
            this.steps[3].status = 0;
        }

        if (this.steps[4].questionTo == this.steps[4].questionFrom) {
            this.steps[4].status = 2;
        }
        else {
            this.steps[4].status = 1;
        }
        if (this.steps[4].questionTo < this.steps[4].questionFrom) {
            this.steps[4].status = 0;
        }

        if (this.steps[5].questionTo == this.steps[5].questionFrom) {
            this.steps[5].status = 2;
        }
        else {
            this.steps[5].status = 1;
        }
        if (this.steps[5].questionTo < this.steps[5].questionFrom) {
            this.steps[5].status = 0;
        }
    }
    countForInventoryAttempted2(num: number) {
        const inventorySurvey = this.matterModel.inventorySurvey;
        const openingSurvey = this.matterModel.openingSurvey;

        this.steps[0].questionTo = openingSurvey.isTermAndConditionAccepted ? 1 : 0;
        this.steps[1].questionTo = this._questionAttempted.countForContactInformation(openingSurvey.decedentContactInformation);
        this.steps[2].questionTo = this._questionAttempted.countForInventoryDecedentAssetInformation(openingSurvey.decedentAssets);
        this.steps[3].questionTo = this._questionAttempted.countForInventoryDecedentDebtInformation(inventorySurvey.decedentDept);
        this.steps[4].questionTo = this._questionAttempted.countForInventoryDocumentInformation(inventorySurvey.documents);
        if (this.matterModel.openingSurvey && this.matterModel.openingSurvey.decedentHeir && this.matterModel.openingSurvey.decedentHeir.isMarried && this.matterModel.openingSurvey.decedentHeir.spouseDetails.length > 0 && !this.matterModel.openingSurvey.decedentHeir.spouseDetails[0].isDeceased) {
            this.steps[5].questionTo = this._questionAttempted.countAttemptedFromWhitelist(inventorySurvey.inventoryClientDetails, INVENTORY_QUESTION_COUNT_KEYS);
        } else {
            this.steps[5].questionTo = this._questionAttempted.countAttemptedFromWhitelist(inventorySurvey.inventoryClientDetails, INVENTORY_QUESTION_COUNT_KEYS, IGNORED_QUESTION_FOR_INVENTORY);
        }

        this.steps[0].questionFrom = 1;
        this.steps[1].questionFrom = 5;
        this.steps[2].questionFrom = this._questionAttempted.totalCountForInventoryDecedentAssetInformation(new ISurveyDecedentAssetsModel());;
        this.steps[3].questionFrom = this._questionAttempted.totalCountForInventoryDecedentDebtInformation(new IInventorySurveyDecedentDeptModel());
        this.steps[4].questionFrom = 9;
        this.steps[5].questionFrom = this._questionAttempted.totalCountForInventoryUserInterviewInformation(new ISurveyInventoryClientDetail(), openingSurvey.decedentHeir);

        if (this.steps[0].questionTo == this.steps[0].questionFrom) {
            this.steps[0].status = 2;
        }
        else {
            this.steps[0].status = 1;
        }
        if (this.steps[0].questionTo == 0) {
            this.steps[0].status = 0;
        }


        if (this.steps[1].questionTo == this.steps[1].questionFrom) {
            this.steps[1].status = 2;
        }
        else {
            this.steps[1].status = 1;
        }

        if (this.steps[1].questionTo < this.steps[1].questionFrom) {
            this.steps[1].status = 0;
        }

        if (this.steps[2].questionTo == this.steps[2].questionFrom) {
            this.steps[2].status = 2;
        }
        else {
            this.steps[2].status = 1;
        }
        if (this.steps[2].questionTo < this.steps[2].questionFrom) {
            this.steps[2].status = 0;
        }


        if (this.steps[3].questionTo == this.steps[3].questionFrom) {
            this.steps[3].status = 2;
        }
        else {
            this.steps[3].status = 1;
        }

        if (this.steps[3].questionTo < this.steps[3].questionFrom) {
            this.steps[3].status = 0;
        }

        if (this.steps[4].questionTo == this.steps[4].questionFrom) {
            this.steps[4].status = 2;
        }
        else {
            this.steps[4].status = 1;
        }
        if (this.steps[4].questionTo < this.steps[4].questionFrom) {
            this.steps[4].status = 0;
        }

        if (this.steps[5].questionTo == this.steps[5].questionFrom) {
            this.steps[5].status = 2;
        }
        else {
            this.steps[5].status = 1;
        }
        if (this.steps[5].questionTo < this.steps[5].questionFrom) {
            this.steps[5].status = 0;
        }

        this.steps[num].status = 1;
    }
    countForAccountingAttempted() {
        const openingSurvey = this.matterModel.openingSurvey;
        const accountingSurvey = this.matterModel.accountingSurvey;

        this.steps[0].questionTo = openingSurvey.isTermAndConditionAccepted ? 1 : 0;
        this.steps[1].questionTo = this._questionAttempted.countForContactInformation(openingSurvey.decedentContactInformation);
        this.steps[2].questionTo = this._questionAttempted.countForAccountingDocumentInformation(this.accountingSurveyModel.documents);
        this.steps[3].questionTo = this._questionAttempted.countForAccountingReceiptsInformation(accountingSurvey.receipts);
        this.steps[4].questionTo = this._questionAttempted.countForAccountingDisbursementInformation(accountingSurvey.disbursements);
        if (accountingSurvey.userInterview != undefined && accountingSurvey.userInterview.fiduciaryAccountPeriods != null && accountingSurvey.userInterview.fiduciaryAccountPeriods.accountTypes == "Statement in Lieu of Account") {
            this.steps[5].questionTo = this._questionAttempted.countAttemptedFromWhitelist(accountingSurvey.userInterview, ACCOUNTING_QUESTION_COUNT_KEYS);
        } else {
            this.steps[5].questionTo = this._questionAttempted.countAttemptedFromWhitelist(accountingSurvey.userInterview, ACCOUNTING_QUESTION_COUNT_KEYS);
        }

        this.steps[0].questionFrom = 1;
        this.steps[1].questionFrom = 5;
        this.steps[2].questionFrom = 5;
        this.steps[3].questionFrom = this._questionAttempted.totalCountForReceipts(new ReceiptData());
        this.steps[4].questionFrom = this._questionAttempted.totalCountForAccountingDisbursement(new Disbursement());
        if (accountingSurvey.userInterview != undefined && accountingSurvey.userInterview.fiduciaryAccountPeriods != null && accountingSurvey.userInterview.fiduciaryAccountPeriods.accountTypes == "Statement in Lieu of Account") {
            this.steps[5].questionFrom = 3;
        } else {
            this.steps[5].questionFrom = 17;
        }

        if (this.steps[0].questionTo == this.steps[0].questionFrom) {
            this.steps[0].status = 2;
        }
        else {
            this.steps[0].status = 1;
        }
        if (this.steps[0].questionTo == 0) {
            this.steps[0].status = 0;
        }
        if (this.steps[5].questionTo == this.steps[5].questionFrom) {
            this.steps[5].status = 2;
        }
        else {
            this.steps[5].status = 1;
        }

        if (this.steps[5].questionTo < this.steps[5].questionFrom) {
            this.steps[5].status = 0;
        }

        if (this.steps[1].questionTo == this.steps[1].questionFrom) {
            this.steps[1].status = 2;
        }
        else {
            this.steps[1].status = 1;
        }

        if (this.steps[1].questionTo < this.steps[1].questionFrom) {
            this.steps[1].status = 0;
        }

        if (this.steps[2].questionTo == this.steps[2].questionFrom) {
            this.steps[2].status = 2;
        }
        else {
            this.steps[2].status = 1;
        }
        if (this.steps[2].questionTo < this.steps[2].questionFrom) {
            this.steps[2].status = 0;
        }


        if (this.steps[3].questionTo == this.steps[3].questionFrom) {
            this.steps[3].status = 2;
        }
        else {
            this.steps[3].status = 1;
        }

        if (this.steps[3].questionTo < this.steps[3].questionFrom) {
            this.steps[3].status = 0;
        }

        if (this.steps[4].questionTo == this.steps[4].questionFrom) {
            this.steps[4].status = 2;
        }
        else {
            this.steps[4].status = 1;
        }
        if (this.steps[4].questionTo < this.steps[4].questionFrom) {
            this.steps[4].status = 0;
        }

        if (this.steps[5].questionTo == this.steps[5].questionFrom) {
            this.steps[5].status = 2;
        }
        else {
            this.steps[5].status = 1;
        }
        if (this.steps[5].questionTo < this.steps[5].questionFrom) {
            this.steps[5].status = 0;
        }
    }
    countForAccountingAttempted2(num: number) {

        if (this.steps[5] == undefined) {
            return;
        }
        const openingSurvey = this.matterModel.openingSurvey;
        const accountingSurvey = this.matterModel.accountingSurvey;

        this.steps[0].questionTo = openingSurvey.isTermAndConditionAccepted ? 1 : 0;
        this.steps[1].questionTo = this._questionAttempted.countForContactInformation(openingSurvey.decedentContactInformation);
        this.steps[2].questionTo = this._questionAttempted.countForAccountingDocumentInformation(this.accountingSurveyModel.documents);
        this.steps[3].questionTo = this._questionAttempted.countForAccountingReceiptsInformation(accountingSurvey.receipts);
        this.steps[4].questionTo = this._questionAttempted.countForAccountingDisbursementInformation(this.accountingSurveyModel.disbursements)

        if (accountingSurvey.userInterview != undefined && accountingSurvey.userInterview.fiduciaryAccountPeriods != null && accountingSurvey.userInterview.fiduciaryAccountPeriods.accountTypes == "Statement in Lieu of Account") {
            this.steps[5].questionTo = this._questionAttempted.countAttemptedFromWhitelist(accountingSurvey.userInterview, ACCOUNTING_QUESTION_COUNT_KEYS);
        } else {
            this.steps[5].questionTo = this._questionAttempted.countAttemptedFromWhitelist(accountingSurvey.userInterview, ACCOUNTING_QUESTION_COUNT_KEYS);
        }

        this.steps[0].questionFrom = 1;
        this.steps[1].questionFrom = 5;
        this.steps[2].questionFrom = 5;
        this.steps[3].questionFrom = this._questionAttempted.totalCountForReceipts(new ReceiptData());
        this.steps[4].questionFrom = this._questionAttempted.totalCountForAccountingDisbursement(new Disbursement());

        if (accountingSurvey.userInterview != undefined && accountingSurvey.userInterview.fiduciaryAccountPeriods != null && accountingSurvey.userInterview.fiduciaryAccountPeriods.accountTypes == "Statement in Lieu of Account") {
            this.steps[5].questionFrom = 3;
        } else {
            this.steps[5].questionFrom = 17;
        }


        if (this.steps[0].questionTo == this.steps[0].questionFrom) {
            this.steps[0].status = 2;
        }
        else {
            this.steps[0].status = 0;
        }
        if (this.steps[0].questionTo == 0) {
            this.steps[0].status = 0;
        }
        if (this.steps[5].questionTo == this.steps[5].questionFrom) {
            this.steps[5].status = 2;
        }
        else {
            this.steps[5].status = 0;
        }

        if (this.steps[5].questionTo < this.steps[5].questionFrom) {
            this.steps[5].status = 0;
        }

        if (this.steps[1].questionTo == this.steps[1].questionFrom) {
            this.steps[1].status = 2;
        }
        else {
            this.steps[1].status = 0;
        }

        if (this.steps[1].questionTo < this.steps[1].questionFrom) {
            this.steps[1].status = 0;
        }

        if (this.steps[2].questionTo == this.steps[2].questionFrom) {
            this.steps[2].status = 2;
        }
        else {
            this.steps[2].status = 0;
        }

        if (this.steps[2].questionTo < this.steps[2].questionFrom) {
            this.steps[2].status = 0;
        }

        if (this.steps[3].questionTo == this.steps[3].questionFrom) {
            this.steps[3].status = 2;
        }
        else {
            this.steps[3].status = 0;
        }
        if (this.steps[3].questionTo < this.steps[3].questionFrom) {
            this.steps[3].status = 0;
        }

        if (this.steps[4].questionTo == this.steps[4].questionFrom) {
            this.steps[4].status = 2;
        }
        else {
            this.steps[4].status = 0;
        }
        if (this.steps[4].questionTo < this.steps[4].questionFrom) {
            this.steps[4].status = 0;
        }
        this.steps[num].status = 1;
    }





    countForNewlyDiscoveredAttempted2(num: number) {
        const isFromUI = (localStorage.getItem("isFromUI")) == "true";
        const openingSurvey = this.matterModel.openingSurvey;

        this.steps[0].questionTo = openingSurvey.isTermAndConditionAccepted ? 1 : 0;
        this.steps[1].questionTo = this._questionAttempted.countForContactInformation(openingSurvey.decedentContactInformation);
        this.steps[2].questionTo = this._questionAttempted.countForNewlyDiscoveredAssetInformation2(openingSurvey.decedentAssets, this.matterModel);

        this.steps[0].questionFrom = 1;
        this.steps[1].questionFrom = 5;
        if (isFromUI)
            this.steps[2].questionFrom = this._questionAttempted.totalCountForInventoryDecedentAssetInformation(new ISurveyDecedentAssetsModel()) + 2;
        else
            this.steps[2].questionFrom = this._questionAttempted.totalCountForInventoryDecedentAssetInformation(new ISurveyDecedentAssetsModel());

        if (!isFromUI) {
            if ((this.matterModel.openingSurvey.isMoreAssets != null && !this.matterModel.openingSurvey.isMoreAssets)) {
                this.steps[2].questionFrom = 11;
                this.steps[2].questionTo = 0;
            }
        }
        if (this.steps[0].questionTo == this.steps[0].questionFrom) {
            this.steps[0].status = 2;
        }
        else {
            this.steps[0].status = 0;
        }
        if (this.steps[0].questionTo == 0) {
            this.steps[0].status = 0;
        }

        if (this.steps[1].questionTo == this.steps[1].questionFrom) {
            this.steps[1].status = 2;
        }
        else {
            this.steps[1].status = 0;
        }

        if (this.steps[1].questionTo < this.steps[1].questionFrom) {
            this.steps[1].status = 0;
        }

        if (this.steps[2].questionTo == this.steps[2].questionFrom) {
            this.steps[2].status = 2;
        }
        else {
            this.steps[2].status = 0;
        }
        if (this.steps[2].questionTo < this.steps[2].questionFrom) {
            this.steps[2].status = 0;
        }


        this.steps[num].status = 1;
    }
    countForNewlyDiscoveredAttempted() {
        const openingSurvey = this.matterModel.openingSurvey;

        this.steps[0].questionTo = openingSurvey.isTermAndConditionAccepted ? 1 : 0;
        this.steps[1].questionTo = this._questionAttempted.countForContactInformation(openingSurvey.decedentContactInformation);
        this.steps[2].questionTo = this._questionAttempted.countForNewlyDiscoveredAssetInformation2(openingSurvey.decedentAssets, this.matterModel);

        this.steps[0].questionFrom = 1;
        this.steps[1].questionFrom = 5;
        this.steps[2].questionFrom = this._questionAttempted.totalCountForInventoryDecedentAssetInformation(new ISurveyDecedentAssetsModel());

        if (!this.matterModel.openingSurvey.isMoreAssets) {
            this.steps[2].questionFrom = 11;
            this.steps[2].questionTo = 0;
        }

        if (this.steps[0].questionTo == this.steps[0].questionFrom) {
            this.steps[0].status = 2;
        }
        else {
            this.steps[0].status = 0;
        }
        if (this.steps[0].questionTo == 0) {
            this.steps[0].status = 0;
        }

        if (this.steps[1].questionTo == this.steps[1].questionFrom) {
            this.steps[1].status = 2;
        }
        else {
            this.steps[1].status = 0;
        }

        if (this.steps[1].questionTo < this.steps[1].questionFrom) {
            this.steps[1].status = 0;
        }

        if (this.steps[2].questionTo == this.steps[2].questionFrom) {
            this.steps[2].status = 2;
        }
        else {
            this.steps[2].status = 0;
        }
        if (this.steps[2].questionTo < this.steps[2].questionFrom) {
            this.steps[2].status = 0;
        }
    }
    async getSurveyData() {
        if (this.apiUrl == null) {
            window.location.reload();
        }
        const encodedText = btoa("getListOfTenant");
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                tenantId: "",
                Authorization: 'Bearer ' + encodedText
            },
            body: JSON.stringify({
                query: Get_SURVEY_LINK_BY_ID_FETCH,
                variables: {
                    id: this.surveyId
                },
            })
        })
        const rsponseBody = await response.json();
        if (rsponseBody.data.surveyLinkById != null) {
            localStorage.setItem('tenantId', rsponseBody.data.surveyLinkById.tenantId);
            localStorage.setItem('matterId', "matter_" + rsponseBody.data.surveyLinkById.matterId);
            localStorage.setItem('isLinkExpired', rsponseBody.data.surveyLinkById.isExpired);
            localStorage.setItem('surveyTypeId', rsponseBody.data.surveyLinkById.surveyType);
            this.surveyTypeId = rsponseBody.data.surveyLinkById.surveyType;
            this.tenantId = rsponseBody.data.surveyLinkById.tenantId;
            this.matterId = "matter_" + rsponseBody.data.surveyLinkById.matterId;

            if (rsponseBody.data.surveyLinkById.isExpired) {
                this.surveyTypeId = "expired";
                return;
            }
            this.getTenantDetails(rsponseBody.data.surveyLinkById.tenantId);
            if (this.apiUrlFromLawFirm != "") {
                localStorage.setItem('apiGatewayUrl', this.apiUrlFromLawFirm);
                this.apiUrl = this.apiUrlFromLawFirm;
            }
            const teantId = localStorage.getItem('tenantId');

            this.tenantId = teantId!;

            this.getOpeningSurveyByFetch();
            this.stepperStepsChanges();
            window.addEventListener('surveyMenuChanged', (event: Event) => {
                const customEvent = event as CustomEvent;
                this.activeRoute = customEvent.detail.selectedMenu;
            });
        }
        return rsponseBody.data;
    }

    async saveSurvey(decedentValues: any) {
        console.log(decedentValues);
    }

    async getTenantDetails(tenantId: string) {
        const encodedText = btoa("getListOfTenant");
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                tenantId: "",
                Authorization: 'Bearer ' + encodedText
            },
            body: JSON.stringify({
                query: Get_TENANT_DETAILS_BY_ID_FETCH,
                variables: {
                    tenantId: tenantId
                },
            })
        })
        const rsponseBody = await response.json();
        if (rsponseBody.data.tenantDetailsById != null) {
            if (rsponseBody.data.tenantDetailsById.tenantName != null) {
                localStorage.setItem('tenantName', rsponseBody.data.tenantDetailsById.tenantName.toString());
                localStorage.setItem('tenantPhoneNumber', rsponseBody.data.tenantDetailsById.phoneNumber.toString());
            }
        }
    }
}
