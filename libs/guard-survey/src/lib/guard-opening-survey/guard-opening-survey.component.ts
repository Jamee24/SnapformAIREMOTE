import { Component, Input, SimpleChanges } from '@angular/core';
import { GuardSurveyService } from '../guard-survey.service';
import { FETCH_LOCATIONS, GET_GUARD_MATTER_BY_ID, Get_S3_BUCKET_CONFIGURATION_FETCH, GUARDIANSHIP_OPENING_SURVEY_BY_ID } from 'libs/survey/src/lib/graphQL/queries';
import { ToastService } from 'src/app/services/toaster.service';
import { UrlEncryptionService } from 'libs/survey/src/lib/service/url-encryption.service';
import { INVENTORY_SURVEY_TAB, OPENING_SURVEY_TAB } from '../guard.constant';
interface Step {
  name: string;
  filledCount: number;
  totalCount: number;
  disabled?: boolean;
}
@Component({
  selector: 'app-guard-opening-survey',
  // standalone: true,
  // imports: [CommonModule],
  templateUrl: './guard-opening-survey.component.html',
  styleUrls: ['./guard-opening-survey.component.scss'],
})
export class GuardOpeningSurveyComponent {
  @Input() selectedTab = "";
  activeStep = 0;
  displayedSteps: Step[] = [];

  guardMatterId: any;
  locationsList: any[] = [];
  name: any;
  phoneNumber: any;
  address: any
  s3BucketModel: any;


  readonly OPENING_SURVEY_TAB = OPENING_SURVEY_TAB;
  readonly INVENTORY_SURVEY_TAB = INVENTORY_SURVEY_TAB;

  private OpeningSurveySteps: Step[] = [
    { name: 'Privacy Policy', filledCount: 0, totalCount: 1 },
    { name: 'Client Information', filledCount: 0, totalCount: 17 },
    { name: 'Ward\'s Information', filledCount: 0, totalCount: 16 },
    { name: 'Next of Kin', filledCount: 0, totalCount: 5 },
    { name: 'Source Of Income', filledCount: 0, totalCount: 23 },
    { name: 'Debts Of Ward', filledCount: 0, totalCount: 1 },
    { name: 'Upload Document', filledCount: 0, totalCount: 12 },
    { name: 'User Interview', filledCount: 0, totalCount: 3 },
  ];
  private inventorySpecificSteps: Step[] = [
    { name: 'Privacy Policy', filledCount: 0, totalCount: 1 },
    { name: 'Client Information', filledCount: 0, totalCount: 17 },
    { name: 'Additional Assets ', filledCount: 0, totalCount: 34 },
    { name: 'Debts Of Ward', filledCount: 0, totalCount: 1 },
    // { name: 'Upload Document', filledCount: 0, totalCount: 12 },
  ];

  constructor(
    private guardSurveyService: GuardSurveyService,
    private toastService: ToastService,
    private _encrption: UrlEncryptionService
  ) { }

  ngOnInit() {
    this.guardMatterId = localStorage.getItem('guardMatterId');
    this.getSurveyById(this.guardMatterId);
    this.getLocations();
    this.getGuardMatterById(this.guardMatterId);
    const env = this.getEnvironment();
    this.getS3BucketConfigurationFetch(env);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedTab']) {
      this.updateDisplayedSteps();
      this.activeStep = 0;
    }
  }

  private updateDisplayedSteps(): void {
    if (this.selectedTab === OPENING_SURVEY_TAB) {
      this.displayedSteps = this.OpeningSurveySteps;
    } else if (this.selectedTab === INVENTORY_SURVEY_TAB) {
      this.displayedSteps = this.inventorySpecificSteps;
    } else {
      this.displayedSteps = [];
    }
  }


  getS3BucketConfigurationFetch(environment: string): void {
    this.guardSurveyService.getS3BucketConfig(Get_S3_BUCKET_CONFIGURATION_FETCH, environment).subscribe({
      next: (response) => {
        if (response?.data?.s3BucketConfigList) {
          this.s3BucketModel = response.data.s3BucketConfigList[0];
          this.s3BucketModel.accessKeyID = this._encrption.DecryptURL(this.s3BucketModel.accessKeyID);
          this.s3BucketModel.secretAccessKey = this._encrption.DecryptURL(this.s3BucketModel.secretAccessKey);
        } else {

          this.toastService.error('Something went wrong', 'Error');
        }
      },
      error: (error) => {


        this.toastService.error('Something went wrong', 'Error');
      }
    });
  }

  getEnvironment(): string {
    switch (location.origin) {
      case 'https://kps-preprod-client-survey.taazaahost.com/': return 'PROD';
      case 'https://kps-preprod-client-survey.taazaahost.com': return 'PROD';
      case 'https://kps-preprod-law-firm.taazaahost.com': return 'PROD';
      case 'https://kps-preprod-law-firm.taazaahost.com/': return 'PROD';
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

        case 'https://app.snapformai.com/': return 'PROD';
        case 'https://app.snapformai.com': return 'PROD';

        case 'https://survey.snapformai.com/': return 'PROD';
        case 'https://survey.snapformai.com': return 'PROD';
      default: throw Error('Unexpected base URL');
    }
  }

  getGuardMatterById(guardMatterId: string | null) {
    this.guardSurveyService.getGuardianshipById(GET_GUARD_MATTER_BY_ID, guardMatterId).subscribe({
      next: (data) => {
        if (data?.data?.guardianshipById) {
          this.guardSurveyService.setGuardMatterByIdData(data.data.guardianshipById);
        }
      },
      error: (error) => {


        this.toastService.error('Something went wrong', 'Error');
      }
    });
  }

  getLocations(): void {
    this.guardSurveyService.getLocations(FETCH_LOCATIONS).subscribe({
      next: (response) => {
        if (response?.data?.locationList) {
          this.locationsList = response.data.locationList;
          this.locationsList.map((location: any) => {
            if (location.isPrimary === true) {
              this.name = location.siteName;
              this.phoneNumber = this.formatPhoneNumber(location.phoneNumber);
              this.address = this.formatAddress(location.streetAddress, location.city, location.state, location.country, location.zipCode);
            }
          });
        }
      },
      error: (error) => {
        console.log('Error: ', error);
      }
    });
  }

  formatAddress(streetAddress?: string, city?: string, state?: string, country?: string, zipCode?: string): string {
    const parts: string[] = [];
    if (streetAddress) parts.push(streetAddress);
    if (city) parts.push(city);
    if (state) parts.push(state);
    if (country) parts.push(country);
    if (zipCode) parts.push(zipCode);
    return parts.join(', ');
  }

  formatPhoneNumber(phoneNumber: string): string {
    const cleaned = phoneNumber.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      throw new Error('Invalid phone number. It must contain exactly 10 digits.');
    }
    const areaCode = cleaned.slice(0, 3);
    const centralOfficeCode = cleaned.slice(3, 6);
    const lineNumber = cleaned.slice(6);
    return `(${areaCode}) ${centralOfficeCode}-${lineNumber}`;
  }

  getSurveyById(id: any): void {
    this.guardSurveyService.getGuardOpeningSurveyById(GUARDIANSHIP_OPENING_SURVEY_BY_ID, id).subscribe({
      next: (response) => {
        if (response?.data?.guardianOpeningSurveyById?.isTermAndConditionAccepted) {
          this.displayedSteps[0].filledCount = 1;
        }
      },
      error: (error) => {
        console.log('Error: ', error);
      }
    });
  }

  onStepChange(index: any): void {
    if (!index) {
      this.activeStep = index;
    } else {
      this.activeStep = index;
    }
  }

  handleData(data: any): void {
    if (data) {
      this.displayedSteps[this.activeStep].filledCount = 1;
    }
  }

  onBackClick(event: any): void {
    if (event === 'fromContactInfo') {
      this.activeStep = 0;
    }
    else if (event === 'fromWardsInfo') {
      this.activeStep = 1;
    }
    else if (event === 'fromNextOfKin') {
      this.activeStep = 2;
    }
    else if (event === 'fromSourceOfIncome') {
      this.activeStep = 3;
    }
    else if (event === 'fromDebtsOfWard') {
      this.activeStep = 4;
    }
    else if (event === 'fromUploadDocument') {
      this.activeStep = 5;
    }
    else if (event === 'fromUserInterview') {
      this.activeStep = 6;
    }
  }

}