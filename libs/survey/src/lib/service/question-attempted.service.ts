/* eslint-disable @typescript-eslint/no-empty-function */
import { Injectable } from '@angular/core';
import { ASUserInterview, Disbursement, IAttachment, IInventorySurveyAdditionalAssetModel, IInventorySurveyDecedentDeptModel, IMatterModel, ISurveryVehicalDetailsModel, ISurveyBankDetailsModel, ISurveyBusinessDetailsModel, ISurveyContactInformationModel, ISurveyDecedentAssetsModel, ISurveyDecedentHeirModel, ISurveyDecedentInformationModel, ISurveyExpectedDetailsModel, ISurveyInsuranceDetailsModel, ISurveyInventoryClientDetail, ISurveyInventoryDecedentAssetsModel, ISurveyInvestmentDetailsModel, ISurveyOpeningClientDetail, ISurveyRealEstateDetailsModel, ISurveyUnCashedDetailsModel, ISurveyValuableDetailsModel, NewlyDiscoveredIncome, ReceiptData } from '../model/api.interface';
import { AttachmentType } from '../model/AttachmentType';
import "reflect-metadata";
import { ConfigItem, IgnoredItem } from '../model/constant.config';

@Injectable({
  providedIn: 'root',
})
export class QuestionAttemptedService {
  constructor() {}

  checkForContactInformation(
    contactInformation: ISurveyContactInformationModel
  ) {
    if (
      contactInformation == null ||
      contactInformation.firstName === null ||
      contactInformation.lastName === null ||
      contactInformation.addresses?.length == 0 ||
      contactInformation.dateOfBirth == null ||
      contactInformation.phoneNumbers?.length == 0 ||
      contactInformation.ssNumber == null
    ) {
      return false;
    }
    return true;
  }

  checkForDecedentInformation(
    contactInformation: ISurveyDecedentInformationModel
  ) {
    if (
      contactInformation == null ||
      contactInformation.deathCertificate.length === 0 ||
      contactInformation.decedentAddress.streetAddress1 === null ||
      contactInformation.decedentAddress.country == null ||
      contactInformation.decedentAddress.state == null ||
      contactInformation.decedentAddress.city == null ||
      contactInformation.decedentAddress.zipCode == null
    ) {
      return false;
    }
    return true;
  }

  checkForDecedentAssetInformation(
    contactInformation: ISurveyDecedentAssetsModel
  ) {
    if (
      contactInformation == null ||
      contactInformation.anyInvestments === null ||
      contactInformation.anyJointBankAccount == null ||
      contactInformation.anyLifeInsurancePolicies == null ||
      contactInformation.anyOwnBusiness == null ||
      contactInformation.anyPaidVehical == null ||
      contactInformation.anyRealEstate == null ||
      contactInformation.anyUncashedChecks == null ||
      contactInformation.anyValuableProperty == null
    ) {
      return false;
    }
    return true;
  }

  checkForDecedentHeirInformation(
    contactInformation: ISurveyDecedentHeirModel
  ) {
    if (
      contactInformation == null ||
      contactInformation.anyChildren == null ||
      contactInformation.anyCustodian === null ||
      contactInformation.isMarried == null
    ) {
      return false;
    }
    return true;
  }

  checkForDecedentDocument(attachments: IAttachment[]) {
    if (attachments == null || attachments.length == 0) {
      return false;
    }
    return true;
  }

  checkForDecedentAdditionalAssetInformation(
    contactInformation: IInventorySurveyAdditionalAssetModel
  ) {
    if (
      contactInformation == null ||
      contactInformation.anyMoreExpectedMoney == null ||
      contactInformation.anyMoreInvestments === null ||
      contactInformation.anyMoreJointBankAccount == null ||
      contactInformation.anyMoreLifeInsurancePolicies == null ||
      contactInformation.anyMoreOwnBusiness == null ||
      contactInformation.anyMorePaidVehical == null ||
      contactInformation.anyMoreRealEstate == null ||
      contactInformation.anyMoreUncashedChecks == null ||
      contactInformation.anyMoreValuableProperty == null ||
      contactInformation.anyPersonWhoReimburseFuneral == null ||
      contactInformation.anyUnpaidAutoLoan == null ||
      contactInformation.anyUnpaidCreditCardBills == null ||
      contactInformation.anyUnpaidMedicalBills == null ||
      contactInformation.anyUnpaidMortgages == null ||
      contactInformation.anyUnpaidUtilityBills == null
    ) {
      return false;
    }
    return true;
  }

  checkForDescendentDebtInformation(
    contactInformation: IInventorySurveyDecedentDeptModel
  ) {
    if (
      contactInformation == null ||
      contactInformation.anyMoreRealEstate == null ||
      contactInformation.anyOtherDebt === null ||
      contactInformation.anyOwesIRSBackTax == null ||
      contactInformation.anyOwesUnpaidCourtJudgments == null ||
      contactInformation.anyPendingLawsuits == null ||
      contactInformation.anyPersonWhoReimburseFuneral == null ||
      contactInformation.anyUnpaidAutoLoan == null ||
      contactInformation.anyUnpaidCreditCardBills == null ||
      contactInformation.anyUnpaidMedicalBills == null ||
      contactInformation.anyUnpaidMortgages == null ||
      contactInformation.anyUnpaidPersonalLoan == null ||
      contactInformation.anyUnpaidPropertyTaxes == null ||
      contactInformation.anyUnpaidUtilityBills == null ||
      contactInformation.owesAnyUnpaidChildSupport == null
    ) {
      return false;
    }
    return true;
  }

  countForDecedentInformation(
    contactInformation: ISurveyDecedentInformationModel
  ): number {
    let count = 0;
    if (contactInformation == null) {
      return 0;
    }

    if (contactInformation.deathCertificate.length > 0) {
      count += 1;
    }
    if (
      contactInformation.ssnNumber != null &&
      contactInformation.ssnNumber != ''
    ) {
      count += 1;
    }

    return count;
  }

  countForDecedentAssetInformation(
    decedentAsset: ISurveyDecedentAssetsModel,
    contact: ISurveyOpeningClientDetail
  ): number {
    let count = 0;
    if (decedentAsset == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(new ISurveyDecedentAssetsModel());

    for (const key of keys) {
      if (
        Reflect.getMetadata(
          'CountForQuestionSurvey',
          new ISurveyDecedentAssetsModel(),
          key
        )
      ) {
        const key2 = key as keyof ISurveyDecedentAssetsModel;
        if (decedentAsset[key2] !== null) {
          count += 1;
        }
      }
    }
    if (
      contact != null &&
      contact.applicantOweEstate != '' &&
      contact.applicantOweEstate != null &&
      Number(contact.applicantOweEstate.replace(/[^\d.-]/g, '')) > 0
    ) {
      count += 1;
    }
    if (
      contact != null &&
      contact.estateOweApplicant != '' &&
      contact.estateOweApplicant != null &&
      Number(contact.estateOweApplicant.replace(/[^\d.-]/g, '')) > 0
    ) {
      count += 1;
    }

    return count;
  }

  countForInventoryDecedentAssetInformation(
    decedentAsset: ISurveyDecedentAssetsModel
  ): number {
    let count = 0;
    if (decedentAsset == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(new ISurveyDecedentAssetsModel());

    if (decedentAsset.vehicalDetails.length > 0) {
      count += 1;
    }
    if (decedentAsset.realEstates.length > 0) {
      count += 1;
    }
    if (decedentAsset.bankDetails.length > 0) {
      count += 1;
    }
    if (decedentAsset.uncashedCheckDetails.length > 0) {
      count += 1;
    }
    if (decedentAsset.ownBusinessDetails.length > 0) {
      count += 1;
    }
    if (decedentAsset.investmentDetails.length > 0) {
      count += 1;
    }
    if (decedentAsset.lifeInsurancePolicies.length > 0) {
      count += 1;
    }
    if (decedentAsset.valuablePersonalProperties.length > 0) {
      count += 1;
    }
    if (decedentAsset.expectedMoneyDetails.length > 0) {
      count += 1;
    }

    return count;
  }

  totalCountForDecedentAssetInformation(
    contactInformation: ISurveyDecedentAssetsModel
  ): number {
    let count = 0;
    if (contactInformation == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(contactInformation);

    for (const key of keys) {
      if (
        Reflect.getMetadata('CountForQuestionSurvey', contactInformation, key)
      ) {
        count++;
      }
    }

    return count + 2;
  }

  totalCountForDecedentDebtInformation(
    contactInformation: ISurveyDecedentHeirModel
  ): number {
    let count = 0;
    if (contactInformation == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(contactInformation);

    for (const key of keys) {
      if (
        Reflect.getMetadata('CountForQuestionSurvey', contactInformation, key)
      ) {
        count++;
      }
    }

    return count;
  }

  totalCountForDecedentHeirInformation(
    contactInformation: ISurveyDecedentHeirModel,
    heir: ISurveyDecedentHeirModel
  ): number {
    let count = 0;
    if (contactInformation == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(contactInformation);

    for (const key of keys) {
      if (heir != null && heir.anyChildren) {
        if (key == 'anyNonFamilyMember') {
          continue;
        }
      } else {
        if (key == 'anyCustodian') {
          continue;
        }
      }
      if (
        Reflect.getMetadata('CountForQuestionSurvey', contactInformation, key)
      ) {
        count++;
      }
    }
    if (
      heir != null &&
      (heir.childrens?.length == 0 || heir.childrens?.length == 1)
    ) {
      if (heir.childrens?.length == 1 && heir.childrens[0].relationship == '') {
        count -= 1;
      } else if (heir.childrens?.length == 0) {
        if (heir.anyChildren == null || heir.anyChildren == false) {
          count -= 1;
        }
      }
    }

    if (heir == null) {
      count = 3;
    }
    if (heir != null) {
      if (heir.anyChildren != undefined && heir.anyChildren == false) {
        count = 3;
      }
    }
    count = 3;
    return count;
  }

  countForDecedentHeirInformation(
    decedentHeir: ISurveyDecedentHeirModel
  ): number {
    let count = 0;
    const keys = Object.getOwnPropertyNames(new ISurveyDecedentHeirModel());

    if (decedentHeir == null) {
      return 0;
    }
    if (decedentHeir.isMarried != null) {
      count += 1;
    }

    if (decedentHeir.anyNonFamilyMember != null) {
      count += 1;
    }

    if (
      decedentHeir.childrens.length == 0 ||
      decedentHeir.childrens.length == 1
    ) {
      if (
        decedentHeir.childrens.length == 1 &&
        decedentHeir.childrens[0].relationship == '' &&
        count > 0
      ) {
        count -= 1;
      }
    }

    if (decedentHeir.anyChildren != null) {
      count = 0;
      if (decedentHeir.anyChildren) {
        count += 1;
        if (decedentHeir.anyCustodian != null) {
          count += 1;
        }
        if (decedentHeir.spouseDetails.length > 0 || decedentHeir.isMarried) {
          count += 1;
        }
      } else {
        count = 0;
        if (decedentHeir.anyChildren != null) {
          count += 1;
        }
        if (decedentHeir.spouseDetails.length > 0 || decedentHeir.isMarried) {
          count += 1;
        }
      }
    }
    ``;
    return count;
  }

  countForContactInformation(
    contactInformation: ISurveyContactInformationModel
  ): number {
    let count = 0;

    if (contactInformation?.firstName == '') {
      count = 4;
      return count;
    }
    if (contactInformation == null) {
      return 0;
    }
    if (
      contactInformation?.addresses !== undefined &&
      contactInformation?.addresses.length > 0
    ) {
      count += 1;
    }
    if (
      contactInformation?.phoneNumbers !== undefined &&
      contactInformation?.phoneNumbers.length > 0
    ) {
      count += 1;
    }
    if (
      contactInformation?.emails !== undefined &&
      contactInformation?.emails.length > 0
    ) {
      count += 1;
    }
    if (
      contactInformation?.firstName !== null &&
      contactInformation?.lastName !== null
    ) {
      count += 1;
    }
    if (
      contactInformation?.ssNumber !== null &&
      contactInformation?.ssNumber !== null
    ) {
      count += 1;
    }
    return count;
  }
  countForDocumentInformation(attachments: IAttachment[]): number {
    let count = 0;
    if (attachments.length == 0) {
      return 0;
    }
    const lastWillAndTestDocuments = attachments.filter(
      (x) => x.uploadType == 'LastWillAndTestament'
    );
    const funeralBillAndPaymentDocuments = attachments.filter(
      (x) => x.uploadType == 'FuneralBillAndPayment'
    );
    if (
      lastWillAndTestDocuments != undefined &&
      lastWillAndTestDocuments.length > 0
    ) {
      count += 1;
    }
    if (
      funeralBillAndPaymentDocuments != undefined &&
      funeralBillAndPaymentDocuments.length > 0
    ) {
      count += 1;
    }
    return count;
  }

  countForDecedentDebtInformation(
    contactInformation: IInventorySurveyDecedentDeptModel
  ): number {
    let count = 0;
    if (contactInformation == null) {
      return 0;
    }
    if (contactInformation?.anyPersonWhoReimburseFuneral !== null) {
      count += 1;
    }
    if (contactInformation?.wasDeceasedOnMedicaid !== null) {
      count += 1;
    }
    if (contactInformation?.anyUnpaidMortgages !== null) {
      count += 1;
    }
    if (contactInformation?.anyUnpaidPropertyTaxes !== null) {
      count += 1;
    }
    if (contactInformation?.anyUnpaidAutoLoan !== null) {
      count += 1;
    }
    if (contactInformation?.anyUnpaidMedicalBills !== null) {
      count += 1;
    }
    if (contactInformation?.anyUnpaidCreditCardBills !== null) {
      count += 1;
    }
    if (contactInformation?.anyUnpaidUtilityBills !== null) {
      count += 1;
    }
    if (contactInformation?.anyUnpaidPersonalLoan !== null) {
      count += 1;
    }
    if (contactInformation?.anyOwesIRSBackTax !== null) {
      count += 1;
    }
    if (contactInformation?.anyOwesUnpaidCourtJudgments !== null) {
      count += 1;
    }
    if (contactInformation?.anyPendingLawsuits !== null) {
      count += 1;
    }
    if (contactInformation?.owesAnyUnpaidChildSupport !== null) {
      count += 1;
    }
    if (contactInformation?.anyOtherDebt !== null) {
      count += 1;
    }
    return count;
  }

  countForInventoryDocumentInformation(attachments: IAttachment[]): number {
    let count = 0;
    if (attachments.length == 0) {
      return 0;
    }
    const bankStatementDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.BankStatement
    );
    const investmentStatementDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.InvestmentStatement
    );
    const retirementAccountStatementDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.RetirementAccountStatement
    );
    const vehicleTitleDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.VehicleTitle
    );
    const lifeInsurancePolicyDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.LifeInsurancePolicy
    );
    const additionalAssetDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.AdditionalAsset
    );
    const funeralBillAndPaymentDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.FuneralBillAndPayment
    );
    const medicalBillDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.MedicalBill
    );
    const copiesOfBillDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.CopiesOfBill
    );

    if (
      copiesOfBillDocuments != undefined &&
      copiesOfBillDocuments.length > 0
    ) {
      count += 1;
    }
    if (medicalBillDocuments != undefined && medicalBillDocuments.length > 0) {
      count += 1;
    }
    if (
      funeralBillAndPaymentDocuments != undefined &&
      funeralBillAndPaymentDocuments.length > 0
    ) {
      count += 1;
    }
    if (
      additionalAssetDocuments != undefined &&
      additionalAssetDocuments.length > 0
    ) {
      count += 1;
    }
    if (
      lifeInsurancePolicyDocuments != undefined &&
      lifeInsurancePolicyDocuments.length > 0
    ) {
      count += 1;
    }

    if (
      vehicleTitleDocuments != undefined &&
      vehicleTitleDocuments.length > 0
    ) {
      count += 1;
    }

    if (
      bankStatementDocuments != undefined &&
      bankStatementDocuments.length > 0
    ) {
      count += 1;
    }
    if (
      investmentStatementDocuments != undefined &&
      investmentStatementDocuments.length > 0
    ) {
      count += 1;
    }
    if (
      retirementAccountStatementDocuments != undefined &&
      retirementAccountStatementDocuments.length > 0
    ) {
      count += 1;
    }
    return count;
  }

  checkForNewDiscoveredAssetsContactInformation(
    newDiscoveredAssets: NewlyDiscoveredIncome
  ) {
    if (
      newDiscoveredAssets == null ||
      newDiscoveredAssets.haveAnyAdditionalIncome === null ||
      newDiscoveredAssets.haveAnyMoreExpenses === null ||
      newDiscoveredAssets.haveAnyMoreProperty == null
    ) {
      return false;
    }
    return true;
  }

  checkForDisbursementContactInformation(disbursement: Disbursement) {
    if (
      disbursement == null ||
      disbursement.isAdministrationCostAndExpenses === null ||
      disbursement.isAttorneyFees === null ||
      disbursement.isDeptsAndClaimsAgainstEstate === null ||
      disbursement.isFiduciaryFees === null ||
      disbursement.isOtherDisbursement === null ||
      disbursement.isOtherDistributedToBeneficiaries === null ||
      disbursement.isPersonalPropertyDisctributed === null ||
      disbursement.isRealPropertyTransferred === null
    ) {
      return false;
    }
    return true;
  }

  checkForReceiptsInformation(disbursement: ReceiptData) {
    if (
      disbursement == null ||
      disbursement.isIncome === null ||
      disbursement.isNotSoldPersonalProperty === null ||
      disbursement.isNotSoldRealProperty === null ||
      disbursement.isOtherReceipt === null ||
      disbursement.isSoldPersonalProperty === null ||
      disbursement.isSoldRealProperty === null
    ) {
      return false;
    }
    return true;
  }

  checkForUserInterviewInformation(disbursement: ASUserInterview) {
    if (
      disbursement == null ||
      disbursement.isAccountProviouslyFilled === null ||
      disbursement.anyBeneficiaryNameWhoseUnkonwAddress === null ||
      disbursement.anyReimbursementForCost === null ||
      disbursement.hasBeginingBalance === null ||
      disbursement.isRemainingBalanceInFiduciaryHandAuto === null ||
      disbursement.hasReviewAllClaimByTrustee === null ||
      disbursement.fiduciaryHasReviewedTheDocketOfCase === null
    ) {
      return false;
    }
    return true;
  }

  totalCountForInventoryDecedentAssetInformation(
    decedentAsset: ISurveyDecedentAssetsModel
  ): number {
    let count = 0;
    if (decedentAsset == null) {
      return 9;
    }

    const keys = Object.getOwnPropertyNames(new ISurveyDecedentAssetsModel());

    for (const key of keys) {
      if (
        Reflect.getMetadata(
          'CountForQuestionSurvey',
          new ISurveyDecedentAssetsModel(),
          key
        )
      ) {
        const key2 = key as keyof ISurveyDecedentAssetsModel;
        if (key2 == 'isNonRentalIncome') {
          continue;
        }
        if (decedentAsset[key2] !== null) {
          count += 1;
        }
      }
    }

    return count;
  }

  countForInventoryDecedentDebtInformation(
    decedentAsset: IInventorySurveyDecedentDeptModel
  ): number {
    let count = 0;
    if (decedentAsset == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(
      new IInventorySurveyDecedentDeptModel()
    );

    for (const key of keys) {
      if (
        Reflect.getMetadata(
          'CountForQuestionSurvey',
          new IInventorySurveyDecedentDeptModel(),
          key
        )
      ) {
        const key2 = key as keyof IInventorySurveyDecedentDeptModel;

        if (decedentAsset[key2] !== null) {
          count += 1;
        }
      }
    }

    return count;
  }

  totalCountForInventoryDecedentDebtInformation(
    decedentAsset: IInventorySurveyDecedentDeptModel
  ): number {
    let count = 0;
    if (decedentAsset == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(
      new IInventorySurveyDecedentDeptModel()
    );

    for (const key of keys) {
      if (
        Reflect.getMetadata(
          'CountForQuestionSurvey',
          new IInventorySurveyDecedentDeptModel(),
          key
        )
      ) {
        const key2 = key as keyof IInventorySurveyDecedentDeptModel;
        if (decedentAsset[key2] !== undefined) {
          count += 1;
        }
      }
    }

    return count;
  }

  totalCountForInventoryUserInterviewInformation(
    decedentAsset: ISurveyInventoryClientDetail,
    heir: ISurveyDecedentHeirModel
  ): number {
    let count = 10;
    if (heir && heir.isMarried) {
      if (!heir.spouseDetails[0].isDeceased) {
        count = 14;
      }
    } else {
      count = 10;
    }
    // if (decedentAsset == null) {
    //     return 0;
    // }
    // const keys = Object.getOwnPropertyNames(new ISurveyInventoryClientDetail());
    // for (const key of keys) {
    //     if (Reflect.getMetadata('CountForQuestionSurvey', new ISurveyInventoryClientDetail(), key)) {
    //         const key2 = key as keyof ISurveyInventoryClientDetail;
    //         // Exclude these 4 API keys when there's no surviving spouse

    //         if (heir != null && (!heir.isMarried || (heir.isMarried && heir.spouseDetails.length > 0 && heir.spouseDetails[0].isDeceased))) {
    //             if (key2 == "isFiduciaryAlsoSurvivingSpouse" || key2 == "isLowestValueVehicle" ||  key2 == "allowanceAmountForSurvivingManual" || key2 == "doesVehicleTransferedWithSpouse") {
    //                 continue;
    //             }
    //         }
    //         if (heir == null) {
    //             if (key2 == "isFiduciaryAlsoSurvivingSpouse" || key2 == "isLowestValueVehicle" || key2 == "allowanceAmountForSurvivingManual" || key2 == "doesVehicleTransferedWithSpouse") {
    //                 continue;
    //             }
    //         }

    //         if (decedentAsset[key2] !== null) {
    //             count += 1;
    //         }
    //     }
    // }

    // if (heir != null) {
    //     if (heir.isMarried) {
    //         if (!heir.spouseDetails[0].isDeceased) {
    //             count = count + 7;
    //         }
    //         else {
    //             count = count + 4;
    //         }
    //     }
    //     else {
    //         count = count + 4;
    //     }
    // }
    // else {
    //     count = count + 4;
    // }
    return count;
  }

  countForNewlyDiscoveredAssetInformation(
    newlyDiscoveredAssets: NewlyDiscoveredIncome
  ): number {
    let count = 0;
    if (newlyDiscoveredAssets == null) {
      return 11;
    }

    const keys = Object.getOwnPropertyNames(new NewlyDiscoveredIncome());

    for (const key of keys) {
      if (
        Reflect.getMetadata(
          'CountForQuestionSurvey',
          new NewlyDiscoveredIncome(),
          key
        )
      ) {
        const key2 = key as keyof NewlyDiscoveredIncome;
        if (newlyDiscoveredAssets[key2] !== null) {
          count += 1;
        }
      }
    }
    return count;
  }

  totalCountForNewlyDiscoveredAsset(
    decedentAsset: NewlyDiscoveredIncome
  ): number {
    let count = 0;
    if (decedentAsset == null) {
      return 11;
    }

    const keys = Object.getOwnPropertyNames(new NewlyDiscoveredIncome());
    for (const key of keys) {
      if (
        Reflect.getMetadata(
          'CountForQuestionSurvey',
          new NewlyDiscoveredIncome(),
          key
        )
      ) {
        const key2 = key as keyof NewlyDiscoveredIncome;
        if (decedentAsset[key2] !== null) {
          count += 1;
        }
      }
    }

    return count;
  }

  countForAccountingDocumentInformation(attachments: IAttachment[]): number {
    let count = 0;

    if (attachments == undefined) {
      return 0;
    }
    if (attachments.length == 0) {
      return 0;
    }
    const bankStatementDocuments = attachments.filter(
      (x) => x.uploadType == AttachmentType.AccountingBankStatement
    );
    const altaStatementForHouseSale = attachments.filter(
      (x) => x.uploadType == AttachmentType.ALTAStatementForHouseSale
    );
    const expensesAndReceiptsFromFiduciaryBeneficiary = attachments.filter(
      (x) =>
        x.uploadType ==
        AttachmentType.ExpensesAndReceiptsFromFiduciaryBeneficiary
    );
    const lawFirmInvoiceAndAttorneyFees = attachments.filter(
      (x) => x.uploadType == AttachmentType.LawFirmInvoiceAndAttorneyFees
    );
    const anyOtherDocument = attachments.filter(
      (x) => x.uploadType == AttachmentType.anyOtherDocument
    );

    if (
      bankStatementDocuments != undefined &&
      bankStatementDocuments.length > 0
    ) {
      count += 1;
    }

    if (
      altaStatementForHouseSale != undefined &&
      altaStatementForHouseSale.length > 0
    ) {
      count += 1;
    }

    if (
      expensesAndReceiptsFromFiduciaryBeneficiary != undefined &&
      expensesAndReceiptsFromFiduciaryBeneficiary.length > 0
    ) {
      count += 1;
    }
    if (
      lawFirmInvoiceAndAttorneyFees != undefined &&
      lawFirmInvoiceAndAttorneyFees.length > 0
    ) {
      count += 1;
    }
    if (anyOtherDocument != undefined && anyOtherDocument.length > 0) {
      count += 1;
    }
    return count;
  }

  countForAccountingReceiptsInformation(receiptData: ReceiptData): number {
    let count = 0;
    if (receiptData == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(new ReceiptData());

    for (const key of keys) {
      if (
        Reflect.getMetadata('CountForQuestionSurvey', new ReceiptData(), key)
      ) {
        const key2 = key as keyof ReceiptData;
        if (receiptData[key2] !== null) {
          count += 1;
        }
      }
    }
    return count;
  }

  totalCountForReceipts(decedentAsset: ReceiptData): number {
    let count = 0;
    if (decedentAsset == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(new ReceiptData());
    for (const key of keys) {
      if (
        Reflect.getMetadata('CountForQuestionSurvey', new ReceiptData(), key)
      ) {
        const key2 = key as keyof ReceiptData;
        if (decedentAsset[key2] !== null) {
          count += 1;
        }
      }
    }

    return count;
  }

  countForAccountingDisbursementInformation(receiptData: Disbursement): number {
    let count = 0;
    if (receiptData == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(new Disbursement());

    for (const key of keys) {
      if (
        Reflect.getMetadata('CountForQuestionSurvey', new Disbursement(), key)
      ) {
        const key2 = key as keyof Disbursement;
        if (receiptData[key2] !== null) {
          count += 1;
        }
      }
    }
    return count;
  }

  totalCountForAccountingDisbursement(decedentAsset: Disbursement): number {
    let count = 0;
    if (decedentAsset == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(new Disbursement());
    for (const key of keys) {
      if (
        Reflect.getMetadata('CountForQuestionSurvey', new Disbursement(), key)
      ) {
        const key2 = key as keyof Disbursement;
        if (decedentAsset[key2] !== null) {
          count += 1;
        }
      }
    }

    return count;
  }

  countForAccountingUserInformation(userInterview: ASUserInterview): number {
    let count = 0;
    if (userInterview == null) {
      return 0;
    }

    const keys = Object.getOwnPropertyNames(new ASUserInterview());

    for (const key of keys) {
      if (
        Reflect.getMetadata(
          'CountForQuestionSurvey',
          new ASUserInterview(),
          key
        )
      ) {
        const key2 = key as keyof ASUserInterview;
        if (
          userInterview.fiduciaryAccountPeriods != undefined &&
          userInterview.fiduciaryAccountPeriods.accountTypes ==
            'Statement in Lieu of Account'
        ) {
          continue;
        } else {
          if (
            key2 == 'reasonForEstateStillPending' ||
            key2 == 'thatNoPersonalProperty'
          ) {
            continue;
          }
          if (userInterview[key2] !== null && userInterview[key2] !== '') {
            count += 1;
          }
        }
      }
    }

    if (
      userInterview.fiduciaryAccountPeriods != null &&
      userInterview.fiduciaryAccountPeriods.accountTypes != null &&
      userInterview.fiduciaryAccountPeriods.accountTypes != '' &&
      userInterview.fiduciaryAccountPeriods.accountServedFrom != null &&
      userInterview.fiduciaryAccountPeriods.accountServedFrom != '' &&
      userInterview.fiduciaryAccountPeriods.accountServedTo != null &&
      userInterview.fiduciaryAccountPeriods.accountServedTo != ''
    ) {
      count += 1;
    }

    if (
      userInterview.fiduciaryAccountPeriods != null &&
      userInterview.fiduciaryAccountPeriods.accountTypes ==
        'Statement in Lieu of Account'
    ) {
      if (
        (userInterview.thatNoPersonalProperty != null &&
          userInterview.thatNoPersonalProperty != undefined &&
          userInterview.thatNoPersonalProperty != false) ||
        (userInterview.thatIhaveAssets != null &&
          userInterview.thatIhaveAssets != undefined &&
          userInterview.thatIhaveAssets != false)
      ) {
        count += 1;
      }
      if (
        userInterview.reasonForEstateStillPending != null &&
        userInterview.reasonForEstateStillPending != undefined
      ) {
        count += 1;
      }
    } else {
      if (
        userInterview.beneficialInterest != null &&
        userInterview.beneficialInterest != '' &&
        userInterview.attorneyFeeInTheAmount != null &&
        userInterview.attorneyFeeInTheAmount != '' &&
        userInterview.costsForReimbursement != null &&
        userInterview.costsForReimbursement != ''
      ) {
        count += 1;
      }
      if (
        userInterview.paidStatutoryFiduciaryFee != null &&
        userInterview.paidStatutoryFiduciaryFee != '' &&
        userInterview.paidStatutoryFiduciaryFeeInTheSumOf != null &&
        userInterview.paidStatutoryFiduciaryFeeInTheSumOf != ''
      ) {
        count += 1;
      }

      if (
        userInterview.waiverPersonList != null &&
        userInterview.waiverPersonList.length > 0
      ) {
        count += 1;
      }
      if (
        userInterview.legateesDeviseesHeirs != null &&
        userInterview.legateesDeviseesHeirs.length > 0
      ) {
        count += 1;
      }
      if (
        userInterview.noticeOfHearingOnAccountData != null &&
        userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnAccountList
          .length > 0 &&
        userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnDate !=
          null &&
        userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnDate !=
          '' &&
        userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnTime !=
          null &&
        userInterview.noticeOfHearingOnAccountData.noticeOfHearingOnTime != ''
      ) {
        count += 1;
      }

      if (
        (userInterview.isAttorney != null ||
          userInterview.isGuradian != null ||
          userInterview.isTrustee != null ||
          userInterview.isFiduciary != null) &&
        userInterview.fiduciaryFee != null &&
        userInterview.fiduciaryFee != '' &&
        userInterview.fiduciaryCost != null &&
        userInterview.fiduciaryCost != ''
      ) {
        count += 1;
      }
    }

    return count;
  }

  countForNewlyDiscoveredAssetInformation2(
    decedentAsset: ISurveyDecedentAssetsModel,
    model: any
  ): number {
    const isFromUI = localStorage.getItem('isFromUI') == 'true';
    let count = 0;
    if (decedentAsset == null) {
      return 11;
    }

    if (model.openingSurvey?.inventorySurveyFillingDate != null) {
      count += 1;
    }
    const vehicalDetails = decedentAsset.vehicalDetails.filter(
      (x: ISurveryVehicalDetailsModel) => x.savedFrom == 'newlyDiscoveredAssets'
    );
    if (vehicalDetails != null && vehicalDetails.length > 0) {
      count += 1;
    }

    if (
      decedentAsset.additionalBond != null &&
      decedentAsset.additionalBond != '' &&
      isFromUI
    ) {
      count += 1;
    }

    const realEstates = decedentAsset.realEstates.filter(
      (x: ISurveyRealEstateDetailsModel) =>
        x.savedFrom == 'newlyDiscoveredAssets'
    );
    if (realEstates != null && realEstates.length > 0) {
      count += 1;
    }

    const bankDetails = decedentAsset.bankDetails.filter(
      (x: ISurveyBankDetailsModel) => x.savedFrom == 'newlyDiscoveredAssets'
    );
    if (bankDetails != null && bankDetails.length > 0) {
      count += 1;
    }

    const uncashedCheckDetails = decedentAsset.uncashedCheckDetails.filter(
      (x: ISurveyUnCashedDetailsModel) => x.savedFrom == 'newlyDiscoveredAssets'
    );
    if (uncashedCheckDetails != null && uncashedCheckDetails.length > 0) {
      count += 1;
    }

    const ownBusinessDetails = decedentAsset.ownBusinessDetails.filter(
      (x: ISurveyBusinessDetailsModel) => x.savedFrom == 'newlyDiscoveredAssets'
    );
    if (ownBusinessDetails != null && ownBusinessDetails.length > 0) {
      count += 1;
    }

    const investmentDetails = decedentAsset.investmentDetails.filter(
      (x: ISurveyInvestmentDetailsModel) =>
        x.savedFrom == 'newlyDiscoveredAssets'
    );
    if (investmentDetails != null && investmentDetails.length > 0) {
      count += 1;
    }

    const lifeInsurancePolicies = decedentAsset.lifeInsurancePolicies.filter(
      (x: ISurveyInsuranceDetailsModel) =>
        x.savedFrom == 'newlyDiscoveredAssets'
    );
    if (lifeInsurancePolicies != null && lifeInsurancePolicies.length > 0) {
      count += 1;
    }

    const valuablePersonalProperties =
      decedentAsset.valuablePersonalProperties.filter(
        (x: ISurveyValuableDetailsModel) =>
          x.savedFrom == 'newlyDiscoveredAssets'
      );
    if (
      valuablePersonalProperties != null &&
      valuablePersonalProperties.length > 0
    ) {
      count += 1;
    }

    const expectedMoneyDetails = decedentAsset.expectedMoneyDetails.filter(
      (x: ISurveyExpectedDetailsModel) => x.savedFrom == 'newlyDiscoveredAssets'
    );
    if (expectedMoneyDetails != null && expectedMoneyDetails.length > 0) {
      count += 1;
    }

    return count;
  }

  countAttemptedFromWhitelist(data: any,
    configList: ConfigItem[],
    ignoredList?: IgnoredItem[]): number {
    let attempted = 0;
    
    // Create a set of ignored keys for faster lookup
    const ignoredKeys = new Set();
    if (ignoredList && Array.isArray(ignoredList) && ignoredList.length > 0) {
        ignoredList.forEach(ignored => {
            if (Array.isArray(ignored.key)) {
                ignored.key.forEach(k => ignoredKeys.add(k));
            } else {
                ignoredKeys.add(ignored.key);
            }
        });
    }
    
    // Group fields that should be counted together

    for (const cfg of configList) {
        // Skip if this configuration is in the ignored list
        if (ignoredList && Array.isArray(ignoredList) && ignoredList.length > 0) { 
            const shouldIgnore = Array.isArray(cfg.key) 
                ? cfg.key.some(k => ignoredKeys.has(k))
                : ignoredKeys.has(cfg.key);
            if (shouldIgnore)
                continue;
        }
            
        const keys = Array.isArray(cfg.key) ? cfg.key : [cfg.key];
        // Helper to check if a single field is attempted
        const isFieldAttempted = (key: string, type: ConfigItem['type']) => {
            const value = data[key];
            switch (type) {
                case 'boolean':
                    return value === true || value === false;
                case 'array':
                    return Array.isArray(value) && value.length > 0;
                case 'string':
                    return typeof value === 'string' && value.trim().length > 0;
                case 'object':
                    if (!value || typeof value !== 'object' || Array.isArray(value)) {
                        return false;
                    }
                    // Check if object has at least one non-null, non-undefined, non-empty value
                    return Object.values(value).some(val => {
                        if (val === null || val === undefined) return false;
                        if (typeof val === 'string') return val.trim().length > 0;
                        if (Array.isArray(val)) return val.length > 0;
                        if (typeof val === 'object') return Object.keys(val).length > 0;
                        return true; // for numbers, booleans, etc.
                    });
                default:
                    return false;
            }
        };
        // ✅ Handle nested type explicitly
        if (cfg.type === 'nested' && typeof cfg.key === 'string') {
            const parentVal = data[cfg.key];
            if (parentVal && typeof parentVal === 'object' && cfg.nestedKey) {
                const nestedVal = parentVal[cfg.nestedKey];
                if ((Array.isArray(nestedVal) && nestedVal.length > 0) ||
                    (typeof nestedVal === 'string' && nestedVal.trim().length > 0) ||
                    (nestedVal && typeof nestedVal === 'object' && Object.keys(nestedVal).length > 0)) {
                    attempted++;
                }
            }
            continue;
        }
        // ✅ Handle array of keys (e.g. ['hearingOnAssetApplicationDate', 'hearingOnAssetApplicationTime'])
        if (Array.isArray(cfg.key)) {
            const isAnyAttempted = keys.some(k => {
              const value = data[k];
              // For boolean type, specifically check if any key is true
              if (cfg.type === 'boolean') {
                return value === true;
              }
              // For other types, use normal field validation
              return isFieldAttempted(k, cfg.type);
            });
            if (isAnyAttempted)
                attempted++;
            continue;
        }
        // ✅ Handle normal (non-nested, non-grouped) fields
        const key = cfg.key;
        if (isFieldAttempted(key, cfg.type))
            attempted++;
    }
    return attempted;
}
}