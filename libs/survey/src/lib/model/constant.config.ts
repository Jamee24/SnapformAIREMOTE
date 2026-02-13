export interface ConfigItem {
    key: string | string[];
    type: 'boolean' | 'array' | 'string' | 'object' | 'nested';
    group?: string;
    nestedKey?: string;
}

export interface IgnoredItem {
    key: string | string[];
    type: string;
}

export enum SurveyType {
    Opening = 'opening',
    Inventory = 'inventory',
    Accounting = "accounting",
    newlyDiscoveredAssets = "newlyDiscoveredAssets",
    assetTransferring = "assetTransferring",
    expired = "expired",

}

export enum ControlsType {
    InputText = 1,
    InputNumber = 2,
    InputSelect = 3,
    Textbox = 4,
}

export const OPENING_QUESTION_COUNT_KEYS: ConfigItem[] = [
    { key: 'didNotLeaveWill', type: 'boolean' },
    { key: 'title', type: 'string' },
    { key: 'isAttachedSupplementalApplication', type: 'boolean' },
    { key: 'personalProperty', type: 'string' },
    { key: 'annualRealPropertyRentals', type: 'string' },
    { key: 'realProperty', type: 'string' },
    { key: 'isPersonEntitledToAdminister', type: 'array' },
    { key: 'waiverDetails', type: 'array' },
    { key: 'waiversOfNoticeOfProbateOfWill', type: 'array' },
    { key: 'isWillAdmittedToCourt', type: 'boolean' },
    { key: [ 'hearingOnApplicationDate', 'hearingOnApplicationTime'], type: 'string' },
    { key: [ 'doesApplicantOfferAttachedBondInAmountOfManual', 'doesApplicantOfferAttachedBondInAmountOfAuto', 'doesApplicantOfferAttachedBondInAmountOfDefault'], type: 'boolean' },
    { key: [ 'isEntitledTheEntireNetProceedOfEstate', 'isApplicantCompanyInOhio'], type: 'boolean' },
    { key: [ 'applicationToAdmitLostWillToProbate', 'applicationToFileWillForRecord', 'applicationToProbateWill'], type: 'boolean' },
    { key: [ 'lastWillAndTestament', 'oneOrMoreCodicils', 'iWillPresentTheOriginalUnalteredDocuments', 'documentsListedAboveAreNowPhysicallyPresent', 'decedentsOriginalLastWillIsLost'], type: 'boolean' },
    { key: [ 'haveWaivedNoticeOfWill', 'isReceivedNoticeOfAdmission', 'haveBeenNotified', 'evidenceOfNotification', 'haveNotBeenNotified'], type: 'boolean' },
];

export const IGNORED_QUESTION_FOR_OPENING: IgnoredItem[] = [
    { key: 'waiversOfNoticeOfProbateOfWill', type: 'array' },
    { key: 'isWillAdmittedToCourt', type: 'boolean' },
    { key: [ 'hearingOnApplicationDate', 'hearingOnApplicationTime'], type: 'string' },
    { key: [ 'applicationToAdmitLostWillToProbate', 'applicationToFileWillForRecord', 'applicationToProbateWill'], type: 'boolean' },
    { key: [ 'lastWillAndTestament', 'oneOrMoreCodicils', 'iWillPresentTheOriginalUnalteredDocuments', 'documentsListedAboveAreNowPhysicallyPresent', 'decedentsOriginalLastWillIsLost'], type: 'boolean' },
    { key: [ 'haveWaivedNoticeOfWill', 'isReceivedNoticeOfAdmission', 'haveBeenNotified', 'evidenceOfNotification', 'haveNotBeenNotified'], type: 'boolean' },
];

export const INVENTORY_QUESTION_COUNT_KEYS: ConfigItem[] = [
    { key: ['isCopyOfScheduleOfAssets', 'isScheduleOfAnyOtherRealProperty', 'isSpouseOfDecedent'], type: 'boolean' },
    { key: ['hearingOnAssetApplicationDate', 'hearingOnAssetApplicationTime'], type: 'string' },
    { key: 'tangiblePersonalProperty', type: 'string' },
    { key: 'inTangiblePersonalProperty', type: 'string' },
    { key: 'realEstate', type: 'string' },
    { key: 'isFiduciaryAlsoSurvivingSpouse', type: 'boolean' },
    { key: 'doesVehicleTransferedWithSpouse', type: 'boolean' },
    { key: 'isLowestValueVehicle', type: 'boolean' },
    { key: 'allowanceAmountForSurvivingSpouse', type: 'string' },
    { key: 'powerOfSaleConsentedHereinIsGeneral', type: 'boolean' },
    { key: 'inCertificateOftransferNo', type: 'boolean' },
    { key: 'additionalBond', type: 'string' },
    { key: 'waiverOfNoticeOfHearing', type: 'array' },
    { key: 'hearingOnApplicationDate', type: 'string' },
];

export const IGNORED_QUESTION_FOR_INVENTORY: IgnoredItem[] = [
    { key: 'isFiduciaryAlsoSurvivingSpouse', type: 'boolean' },
    { key: 'doesVehicleTransferedWithSpouse', type: 'boolean' },
    { key: 'isLowestValueVehicle', type: 'boolean' },
    { key: 'allowanceAmountForSurvivingSpouse', type: 'string' },
];

export const ACCOUNTING_QUESTION_COUNT_KEYS: ConfigItem[] = [
    { key: 'fiduciaryAccountPeriods', type: 'object' },
    { key: 'noticeOfHearingOnAccountData', type: 'nested', nestedKey: 'noticeOfHearingOnAccountList' },
    { key: 'extendEstateAdministrationSixMonth', type: 'boolean' },
    { key: 'noticeToExtendAdministrationBeyondSixMonths', type: 'boolean' },
    { key: 'haveCertificateOfTerminationAttorneyFee', type: 'boolean' },
    { key: 'haveCertificateOfTerminationFiduciaryFee', type: 'boolean' },
    { key: 'isAccountProviouslyFilled', type: 'boolean' },
    { key: 'hasBeginingBalance', type: 'boolean' },
    { key: 'remainingBalanceInFiduciaryHand', type: 'string' },
    { key: 'anyBeneficiaryNameWhoseUnkonwAddress', type: 'boolean' },
    { key: 'beneficiaryListOfSpecificBequestPerson', type: 'array' },
    { key: 'hasReviewAllClaimByTrustee', type: 'boolean' },
    { key: 'legateesDeviseesHeirs', type: 'array' },
    { key: 'anyReimbursementForCost', type: 'boolean' },
    { key: 'magistrateOrderDetailList', type: 'array' },
    { key: 'isBeneficiaryShare', type: 'boolean' },
    { key: 'waiverPersonList', type: 'array' },
];