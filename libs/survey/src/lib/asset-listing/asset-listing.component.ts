import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataDetails, IS3BucketModel, ISurveyModel } from '../model/api.interface';
import { TableListingComponent } from '../table-listing/table-listing.component';
import { AssetTransactionFormComponent } from '../asset-transaction-form/asset-transaction-form.component';
import { MatDialog } from '@angular/material/dialog';
import { LoaderService } from '../service/loader.service';
import { GET_OPENING_SURVEY } from '../graphQL/queries';

interface KeyValuePair {
    [key: string]: any;
}

@Component({
    selector: 'app-asset-listing',
    standalone: true,
    imports: [CommonModule, TableListingComponent, AssetTransactionFormComponent],
    templateUrl: './asset-listing.component.html',
    styleUrls: ['./asset-listing.component.scss'],
})
export class AssetListingComponent implements OnInit {
    isDataLoaded: boolean;
    @Input() activeStep = 0;
    @Input() surveyTypeId = '';
    @Input() surveyModal = {} as ISurveyModel;
    @Input() matterId = "";
    @Input() s3BucketModel = {} as IS3BucketModel;
    @Input() isReadOnlyMode = false;

  vehicleData: DataDetails = {} as DataDetails;
  realEstatesData: DataDetails = {} as DataDetails;
  bankAccountsData: DataDetails = {} as DataDetails;
  uncashedChequesData: DataDetails = {} as DataDetails;
  businessData: DataDetails = {} as DataDetails;
  investmentsData: DataDetails = {} as DataDetails;
  lifeInsuranceData: DataDetails = {} as DataDetails;
  personalPropertyData: DataDetails = {} as DataDetails;
  settlementJudgementData: DataDetails = {} as DataDetails;
  bankAccountSymbolInfo = { field: 'bankBalance', value: '$' };
  unCashedChequeSymbolInfo = { field: 'amount', value: '$' };
  businessSymbolInfo = { field: 'value', value: '$' };
  investmentSymbolInfo = { field: 'currentValue', value: '$' };
  lifeInsuranceSymbolInfo = { field: 'benefitValue', value: '$' };
  personalPropertySymbolInfo = { field: 'propertyValue', value: '$' };
  settlementSymbolInfo = { field: 'expectedAmount', value: '$' };
  tenantId: string;
  apiUrl: string;
  tableName!: string;

    constructor(
        private dialog: MatDialog,
        private cdr: ChangeDetectorRef,
        private loader: LoaderService
    ) {
        this.tenantId = "";
        this.apiUrl = "";
        this.isDataLoaded = false;
    }

    ngOnInit() {
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 2000);
      this.getOpeningSurveyAssets();
    }

    extractData() {

        // Fetch Vehicles Data
        this.vehicleData.tableHeader = ['Type', 'Year', 'Manufacturer', 'Model', 'Status', 'Documents', '']
        const vehicleKeys = ['type', 'year', 'make', 'model', 'vehicalAttachments', 'soldTransferStatus'];
        const vehicleData = this.surveyModal.decedentAssets.vehicalDetails.filter((item) => item.savedFrom !== '');
        const extractImagesArr = this.filterObjectKeys(vehicleData, vehicleKeys);
        const replaceImageKeys = this.transformData(extractImagesArr)
        this.vehicleData.tableBody = replaceImageKeys;
        this.vehicleData?.tableBody ? this.addButton(this.vehicleData?.tableBody) : null;

        // Fetch Real Estate Data
        this.realEstatesData.tableHeader = ['Street Address', 'Country', 'City', 'State', 'Zip Code', 'Address Type', 'Status', '']
        const realEstateKeys = ['streetAddress1', 'country', 'city', 'state', 'zipCode', 'addressType', 'soldTransferStatus'];
        const realEstateData = this.surveyModal.decedentAssets.realEstates.filter((item) => item.savedFrom !== '');
        this.realEstatesData.tableBody = this.filterObjectKeys(realEstateData, realEstateKeys);
        this.realEstatesData?.tableBody ? this.addButton(this.realEstatesData?.tableBody) : null;

        // Fetch Bank Accounts Data
        this.bankAccountsData.tableHeader = ['Bank Name', 'Account Number', 'Amount/Value/Balance', 'Status', ''];
        const bankAccountKeys = ['bankName', 'accountNo', 'bankBalance', 'soldTransferStatus'];
        const bankAccountData = this.surveyModal.decedentAssets.bankDetails.filter((item) => item.savedFrom !== '');
        this.bankAccountsData.tableBody = this.filterObjectKeys(bankAccountData, bankAccountKeys);
        this.bankAccountsData?.tableBody ? this.addButton(this.bankAccountsData?.tableBody) : null;

        // Fetch Uncahsed Checks Data
        this.uncashedChequesData.tableHeader = ['Payer Name', 'Amount', 'Status', ''];
        const uncashedChequesKeys = ['payerName', 'amount', 'soldTransferStatus'];
        const uncashedChequesData = this.surveyModal.decedentAssets.uncashedCheckDetails.filter((item) => item.savedFrom !== '');
        this.uncashedChequesData.tableBody = this.filterObjectKeys(uncashedChequesData, uncashedChequesKeys);
        this.uncashedChequesData?.tableBody ? this.addButton(this.uncashedChequesData?.tableBody) : null;

        // Fetch Business Data
        this.businessData.tableHeader = ['Business Name', 'Type', 'Co-owners', 'Amount', 'Status', ''];
        const businessKeys = ['businessName', 'businessType', 'coOwners', 'value', 'soldTransferStatus'];
        const businessData = this.surveyModal.decedentAssets.ownBusinessDetails.filter((item) => item.savedFrom !== '');
        this.businessData.tableBody = this.filterObjectKeys(businessData, businessKeys);
        this.businessData?.tableBody ? this.addButton(this.businessData?.tableBody) : null;

        // Fetch Investments Data
        this.investmentsData.tableHeader = ['Investment Name', 'Account Number', 'Current Value', 'Status', ''];
        const investmentKeys = ['investmentName', 'accountNumber', 'currentValue', 'soldTransferStatus'];
        const investmentData = this.surveyModal.decedentAssets.investmentDetails.filter((item) => item.savedFrom !== '');
        this.investmentsData.tableBody = this.filterObjectKeys(investmentData, investmentKeys);
        this.investmentsData?.tableBody ? this.addButton(this.investmentsData?.tableBody) : null;

        // Fetch Life Insurance Data
        this.lifeInsuranceData.tableHeader = ['Policy Name', 'Benefit Value', 'Beneficiary Name(Multiple)', 'Status', ''];
        const lifeInsuranceKeys = ['policyName', 'benefitValue', 'beneficiaryName', 'soldTransferStatus'];
        const lifeInsuranceData = this.surveyModal.decedentAssets.lifeInsurancePolicies.filter((item) => item.savedFrom !== '');
        this.lifeInsuranceData.tableBody = this.filterObjectKeys(lifeInsuranceData, lifeInsuranceKeys);
        this.lifeInsuranceData?.tableBody ? this.addButton(this.lifeInsuranceData?.tableBody) : null;

        // Fetch Personal Property Data
        this.personalPropertyData.tableHeader = ['Name', 'Value', 'Status', '']
        const personalPropertyKeys = ['propertyName', 'propertyValue', 'soldTransferStatus'];
        const personalPropertyData = this.surveyModal.decedentAssets.valuablePersonalProperties.filter((item) => item.savedFrom !== '');
        this.personalPropertyData.tableBody = this.filterObjectKeys(personalPropertyData, personalPropertyKeys);
        this.personalPropertyData?.tableBody ? this.addButton(this.personalPropertyData?.tableBody) : null;

        // Fetch Personal Property Data
        this.settlementJudgementData.tableHeader = ['Expected Date', 'Name/Case Name', 'Amount', 'Status', ''];
        const settlementJudgementKeys = ['expectedDate', 'caseName', 'expectedAmount', 'soldTransferStatus'];
        const settlementJudgementData = this.surveyModal.decedentAssets.expectedMoneyDetails.filter((item) => item.savedFrom !== '');
        const dataWithFormattedDate = this.formatDate(settlementJudgementData);
        this.settlementJudgementData.tableBody = this.filterObjectKeys(dataWithFormattedDate, settlementJudgementKeys);
        this.settlementJudgementData?.tableBody ? this.addButton(this.settlementJudgementData?.tableBody) : null;
    }

    addButton(data: any): void {
      data.map((item: any) => {
        if (item.soldTransferStatus === 'Sold' || item.soldTransferStatus === 'Transferred') {
          item.btnText = 'Update';
        } else {
          item.btnText = 'Transfer';
        }
      });
    }

    formatDate(data: any[]): any[] {
        return data.map((item: any) => {
            const date = new Date(item.expectedDate);
            const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
            // Update the `expectedDate` property in each object
            item.expectedDate = date.toLocaleDateString('en-US', options);
            return item; // Return the updated item
        });
    }

    transformData(data: any) {
        return data.map((item: any) => {
            // Extract `docUrl` from each `vehicalAttachments` item where `docUrl` is not empty
            const imagesArr = item.vehicalAttachments
                .filter((attachment: any) => attachment.docUrl && attachment.docUrl.trim() !== '')
                .map((attachment: any) => attachment.docUrl);

            // Create a new object with `imagesArr` and omit `vehicalAttachments`
            const { vehicalAttachments, ...rest } = item;
            return { ...rest, imagesArr };
        });
    }

  filterObjectKeys(data: Array<KeyValuePair>, keys: Array<string>): Array<KeyValuePair> {
    return data.map(item => {
      const filteredItem: KeyValuePair = {};
      keys.forEach(key => {
        if (key in item) {
          filteredItem[key] = item[key];
        }
      });
      if (!filteredItem['soldTransferStatus']) {
        filteredItem['soldTransferStatus'] = 'Not Sold';
      }
      return filteredItem;
    });
  }

  getClickInfo(data: any) {
    if (data && data.btnText) {
      this.tableName = data.tableName;
      const dataCopy = JSON.parse(JSON.stringify(data));
      this.openFormDialog(dataCopy);
    }
  }
    openFormDialog(data: any) {
        const dialogRef = this.dialog.open(AssetTransactionFormComponent, {
          width: '900px',
          data: {
            ...data,
            tableName: this.tableName,
            surveyModal: this.surveyModal,
            s3BucketModel: this.s3BucketModel
          },
          disableClose: true
        });
        dialogRef.afterClosed().subscribe(result => {
          if(result) {
            this.getOpeningSurveyAssets();
          }
        });
    }

    async getOpeningSurveyAssets() {


        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;

        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;
        const matterIdSplitted = this.matterId.split("_");

        this.loader.setLoadingData(true);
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
            this.surveyModal.decedentAssets = rsponseBody.data.mattersById.openingSurvey.decedentAssets;
            this.surveyModal.documentKey = this.matterId;
            this.extractData();
            this.isDataLoaded = true;
            this.loader.setLoadingData(false);
        }
        else {
            this.loader.setLoadingData(false);
        }
    }

}