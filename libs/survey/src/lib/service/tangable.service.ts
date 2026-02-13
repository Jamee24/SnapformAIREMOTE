import { Injectable } from '@angular/core';
import { ISurveryVehicalDetailsModel, ISurveyBankDetailsModel, ISurveyBusinessDetailsModel, ISurveyDecedentAssetsModel, ISurveyExpectedDetailsModel, ISurveyExpectedIncomeDetailsModel, ISurveyInsuranceDetailsModel, ISurveyInvestmentDetailsModel, ISurveyRealEstateDetailsModel, ISurveyUnCashedDetailsModel, ISurveyValuableDetailsModel } from '../model/api.interface';



@Injectable({
    providedIn: 'root'
})


export class TangableService {
    tangibleValue: number;
    inTangibleValue: number;
    realEstateValue: number;
    constructor() {
        this.tangibleValue = 0;
        this.inTangibleValue = 0;
        this.realEstateValue = 0;
    }

    checkForTangibleValue(decedentAssets: ISurveyDecedentAssetsModel): any {
        this.tangibleValue = 0;


        decedentAssets.vehicalDetails.filter(x => x.blueBook != null && x.blueBook != "").map((vehicalDetailModel: ISurveryVehicalDetailsModel) => this.tangibleValue += Number(vehicalDetailModel.blueBook));
        decedentAssets.valuablePersonalProperties.filter(x => x.propertyValue != null && x.propertyValue != "").map((vehicalDetailModel: ISurveyValuableDetailsModel) => {
            return this.tangibleValue += Number(vehicalDetailModel.propertyValue);
        });
        return this.tangibleValue;

    }

    checkForInTangibleValue(decedentAssets: ISurveyDecedentAssetsModel): any {
        this.inTangibleValue = 0;


        decedentAssets.nonRentalIncomes.filter(x => x.amount != null && x.amount != "").map((vehicalDetailModel: ISurveyExpectedIncomeDetailsModel) => this.inTangibleValue += Number(vehicalDetailModel.amount?.replace(/[^\d.-]/g, '')));
        decedentAssets.bankDetails.filter(x => x.bankBalance != null && x.bankBalance != "").map((vehicalDetailModel: ISurveyBankDetailsModel) => this.inTangibleValue += Number(vehicalDetailModel.bankBalance?.replace(/[^\d.-]/g, '')));
        decedentAssets.uncashedCheckDetails.filter(x => x.amount != null && x.amount != "").map((vehicalDetailModel: ISurveyUnCashedDetailsModel) => this.inTangibleValue += Number(vehicalDetailModel.amount?.replace(/[^\d.-]/g, '')));
        decedentAssets.ownBusinessDetails.filter(x => x.value != null && x.value != "").map((vehicalDetailModel: ISurveyBusinessDetailsModel) => this.inTangibleValue += Number(vehicalDetailModel.value?.replace(/[^\d.-]/g, '')));
        decedentAssets.investmentDetails.filter(x => x.currentValue != null && x.currentValue != "").map((vehicalDetailModel: ISurveyInvestmentDetailsModel) => this.inTangibleValue += Number(vehicalDetailModel.currentValue?.replace(/[^\d.-]/g, '')));
        decedentAssets.lifeInsurancePolicies.filter(x => x.benefitValue != null && x.benefitValue != "").map((vehicalDetailModel: ISurveyInsuranceDetailsModel) => this.inTangibleValue += Number(vehicalDetailModel.benefitValue?.replace(/[^\d.-]/g, '')));
        decedentAssets.expectedMoneyDetails.filter(x => x.expectedAmount != null && x.expectedAmount != "").map((vehicalDetailModel: ISurveyExpectedDetailsModel) => this.inTangibleValue += Number(vehicalDetailModel.expectedAmount?.replace(/[^\d.-]/g, '')));
        return this.inTangibleValue;

    }

    checkForRealEstateValue(decedentAssets: ISurveyDecedentAssetsModel): any {
        this.realEstateValue = 0;
        decedentAssets.realEstates.filter(x => x.value != null && x.value != "").map((vehicalDetailModel: ISurveyRealEstateDetailsModel) => this.realEstateValue += Number(vehicalDetailModel.value?.replace(/[^\d.-]/g, '')));
        return this.realEstateValue;

    }
}
