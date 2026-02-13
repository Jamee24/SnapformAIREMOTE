import { AttachmentType } from "./AttachmentType";
import 'reflect-metadata';

export interface IStepperModel {
    name?: string;
    questionFrom?: number;
    questionTo?: number;
    isCompleted?: boolean;
    isActiveStep?: boolean;
    status?: number;
    stepNo: number;
    isAttempted: boolean;
}

export interface IAssetsModel {
    title?: string;
    value?: null;
}



export class ISurveyModel {
    isTermAndConditionAccepted: boolean;
    documentKey?: string;
    decedentContactInformation: ISurveyContactInformationModel;
    decedentInformation: ISurveyDecedentInformationModel;
    decedentAssets: ISurveyDecedentAssetsModel;
    decedentHeir: ISurveyDecedentHeirModel;
    openingClientDetails: ISurveyOpeningClientDetail
    documents: IAttachment[];
    isMoreAssets: boolean;
    inventorySurveyFillingDate: string;
    constructor() {
        this.isTermAndConditionAccepted = false;
        this.documentKey = '';
        this.decedentContactInformation = new ISurveyContactInformationModel();
        this.decedentInformation = new ISurveyDecedentInformationModel();
        this.decedentAssets = new ISurveyDecedentAssetsModel();
        this.decedentHeir = new ISurveyDecedentHeirModel();
        this.openingClientDetails = new ISurveyOpeningClientDetail();
        this.documents = [];
        this.isMoreAssets = false;
        this.inventorySurveyFillingDate = "";
    }
}

export class ISurveyContactInformationModel {
    ssNumber?: string;
    prefix?: string;
    firstName?: string;
    middleName?: string;
    lastName?: string;
    dateOfBirth?: string;
    company?: string;
    emails?: ISurveyContactEmailModel[];
    addresses?: ISurveyContactAddressModel[];
    phoneNumbers?: ISurveyContactPhonesModel[];
    photoIdDocuments?: IAttachment[];

    constructor() {
        this.ssNumber = '';
        this.prefix = '';
        this.firstName = '';
        this.middleName = '';
        this.lastName = '';
        this.dateOfBirth = '';
        this.company = '';
        this.emails = new Array(new ISurveyContactEmailModel());
        this.addresses = new Array(new ISurveyContactAddressModel());
        this.phoneNumbers = new Array(new ISurveyContactPhonesModel());
        this.photoIdDocuments = [];
    }
}

export class ISurveyContactEmailModel {
    emailAddress?: string;
    type?: string;
    isPrimary?: boolean;
    constructor() {
        this.emailAddress = '';
        this.type = 'Personal';
        this.isPrimary = false;
    }
}

export class ISurveyContactAddressModel {
    streetAddress1?: string;
    streetAddress2?: string;
    state?: string;
    country?: string;
    city?: string;
    zipCode?: string;
    addressType?: string;
    isPrimary?: boolean;
    county?: string;
    postalOffice?: string;

    constructor() {
        this.postalOffice = "";
        this.county = "";
        this.streetAddress1 = '';
        this.streetAddress2 = '';
        this.state = 'OH';
        this.country = 'US';
        this.city = '';
        this.zipCode = '';
        this.addressType = 'home';
        this.isPrimary = false;
    }
}

export class ISurveyContactPhonesModel {
    phoneNumber?: string;
    type?: string;
    isPrimary?: boolean;
    constructor() {
        this.phoneNumber = '';
        this.type = 'mobile';
        this.isPrimary = false;
    }
}

export class ISurveyDecedentInformationModel {
    filedBankruptcy?: boolean;
    deniedABond?: boolean;
    lowCreditScore?: boolean;
    deathCertificate: IAttachment[];
    decedentAddress: addressWithCounty;
    ssnNumber?: string;
    constructor() {
        this.decedentAddress = new addressWithCounty();
        this.deathCertificate = [];
        this.filedBankruptcy = false;
        this.deniedABond = false;
        this.lowCreditScore = false;
        this.ssnNumber = "";
    }
}
export class addressWithCounty {
    constructor() {
        this.streetAddress1 = "";
        this.state = "";
        this.country = "";
        this.zipCode = "";
        this.city = "";
        this.county = "";
        this.addressType = "";
        this.isPrimary = true;
    }
    streetAddress1: string;
    state: string;
    country: string;
    zipCode: string;
    city: string;
    county: string;
    addressType: string;
    isPrimary: boolean;
}
export class IDownloadModel {
    constructor() {
        this.file = new IAttachment();
        this.s3BucketModel = new IS3BucketModel();
    }
    s3BucketModel: IS3BucketModel
    file: IAttachment;
}
export class IAttachment {
    constructor() {
        this.originalName = '';
        this.name = '';
        this.docUrl = '';
        this.docExtension = '';
        this.eTag = '';
        this.key = '';
        this.id = "0";
        this.typeName = "Document";
        this.uploadType = AttachmentType.DeathCertificate;
        this.size = '';
        this.uploadedOn = '';

    }
    uploadedOn: string;
    typeName: string;
    id: string;
    key: string;
    originalName: string;
    name: string;
    docUrl: string;
    uploadType?: string;
    docExtension: string;
    eTag: string;
    size: string;
}
export class ISurveyDecedentAssetsModel {
    vehicalDetails: ISurveryVehicalDetailsModel[];
    vehicalUserInterview: ISurveryVehicalUserInterviewModel[];
    propertySaleLocations: ISurveryPropertySaleLocationsModel[];
    realEstates: ISurveyRealEstateDetailsModel[];
    bankDetails: ISurveyBankDetailsModel[];
    uncashedCheckDetails: ISurveyUnCashedDetailsModel[];
    ownBusinessDetails: ISurveyBusinessDetailsModel[];
    investmentDetails: ISurveyInvestmentDetailsModel[];
    lifeInsurancePolicies: ISurveyInsuranceDetailsModel[];
    valuablePersonalProperties: ISurveyValuableDetailsModel[];
    expectedMoneyDetails: ISurveyExpectedDetailsModel[];
    nonRentalIncomes: ISurveyExpectedIncomeDetailsModel[];
    distributionInKindUserInterview: ISurveryDistributionInKindlUserInterviewModel[];
    additionalBondList:applicantOffersAttachedBondList[];

    @CountForQuestionSurvey
    public isNonRentalIncome?: boolean | string;
    @CountForQuestionSurvey
    public anyPaidVehical?: boolean;
    @CountForQuestionSurvey
    public anyRealEstate?: boolean;
    @CountForQuestionSurvey
    public anyJointBankAccount?: boolean;
    @CountForQuestionSurvey
    public anyUncashedChecks?: boolean;
    @CountForQuestionSurvey
    public anyOwnBusiness?: boolean;
    @CountForQuestionSurvey
    public anyInvestments?: boolean;
    @CountForQuestionSurvey
    public anyLifeInsurancePolicies?: boolean;
    @CountForQuestionSurvey
    public anyValuableProperty?: boolean;
    @CountForQuestionSurvey
    public anyExpectedMoney?: boolean;

    @CountForQuestionSurvey
    public additionalBond?: string;

    constructor() {
        this.anyPaidVehical = false;
        this.anyRealEstate = false;
        this.anyJointBankAccount = false;
        this.anyUncashedChecks = false;
        this.anyOwnBusiness = false;
        this.anyInvestments = false;
        this.anyLifeInsurancePolicies = false;
        this.anyValuableProperty = false;
        this.anyExpectedMoney = false;
        this.isNonRentalIncome = false;

        this.nonRentalIncomes = new Array(new ISurveyExpectedIncomeDetailsModel())
        this.vehicalDetails = new Array(new ISurveryVehicalDetailsModel());
        this.vehicalUserInterview = new Array(new ISurveryVehicalUserInterviewModel());
        this.propertySaleLocations = new Array(new ISurveryPropertySaleLocationsModel());
        this.realEstates = new Array(new ISurveyRealEstateDetailsModel());
        this.bankDetails = new Array(new ISurveyBankDetailsModel());
        this.uncashedCheckDetails = new Array(new ISurveyUnCashedDetailsModel());
        this.ownBusinessDetails = new Array(new ISurveyBusinessDetailsModel());
        this.investmentDetails = new Array(new ISurveyInvestmentDetailsModel());
        this.lifeInsurancePolicies = new Array(new ISurveyInsuranceDetailsModel());
        this.valuablePersonalProperties = new Array(new ISurveyValuableDetailsModel());
        this.expectedMoneyDetails = new Array(new ISurveyExpectedDetailsModel())
        this.distributionInKindUserInterview = new Array(new ISurveryDistributionInKindlUserInterviewModel());
        this.additionalBondList = new Array(new applicantOffersAttachedBondList());
    }
}

export class ISurveryVehicalUserInterviewModel {
    anySpecialAllegation?: boolean;
    beforeExpirationSale?: boolean;
    beneficiaries?: string[];
    propertyNotPerishable?: boolean;
    specialAllegationText?: string;
    spouseConsentToSale?: boolean;
    spouseDoesNotConsentToSale?: boolean
}

export class ISurveryDistributionInKindlUserInterviewModel {
    areAssetsSufficientForDebts?: null;
    areDebtsPaidOrSecured?: null;
    allInterestedPersonsConsented?: null;
    allInterestedPersonsNotConsented?: null;
    consents?: string[];
    satisfyAllowanceForSupport?: boolean;
    includeSurvivingSpouse?: boolean;
    includeMinorChildren?: boolean;
    consentBySurvivingSpouse?: boolean;
    specificMonetaryShareDue?: null;
    propertyValueDistributedToSpouse?: null;
    probateAssetsPreviouslyReceived?: null;
    remainingSpecificMonetaryShare?: null;
    noticeOfHearingPersons?: INoticeOfHearingPersons[]
    hearingDate?: null;
    hearingTime?: null
}

interface INoticeOfHearingPersons {
    name: string | null;
    streetAddress: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
    county: string | null;
    relationship: string | null;
}

export class ISurveryVehicalDetailsModel {
    type?: string;
    year?: string;
    make?: string;
    model?: string;
    mileage?: string;
    condition?: string;
    length?: string;
    bodyType?: string;
    titleNo?: string;
    serialNo?: string;
    savedFrom?: string;
    color?: string;
    blueBook?: string;
    isLowestValuedVehical: boolean;
    isVehicleTransferredToSpouse: boolean;
    appraised?: boolean;
    vehicalAttachments: IAttachment[];
    salePending?: SalePending;
    soldDistribution?: SoldDistribution;
    soldTransferStatus?: string;
    soldTransferUsers?: SoldTransferUser[];
    soldTransferAttachments?: IAttachment[];
    vehicleAssetTransferring: VehicleAssetTransferring
    assetTransferringStatus: string;
    isDrafted?: boolean;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    constructor() {
        this.assetTransferringStatus = "";
        this.vehicleAssetTransferring = new VehicleAssetTransferring();
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.blueBook = '';
        this.color = '';
        this.type = '';
        this.year = '';
        this.make = '';
        this.model = '';
        this.mileage = '';
        this.condition = '';
        this.length = '';
        this.bodyType = '';
        this.titleNo = '';
        this.serialNo = '';
        this.savedFrom = '';
        this.vehicalAttachments = [];
        this.isLowestValuedVehical = false;
        this.isVehicleTransferredToSpouse = false;
        this.appraised = false;
        this.isDrafted = false;
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}

export class ISurveyRealEstateDetailsModel {
    propertyType?: string;
    streetAddress1?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    city?: string;
    addressType?: string;
    appraised?: boolean;
    savedFrom?: string;
    discription?: string;
    value?: string;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    parcelNo: string;
    instrumentNo: string;
    county: string;
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    realEstateTransfer?: RealEstateTransfer;
    transferees?: ITransferees[]
    isDrafted?: boolean;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    realAssetAttachments: IAttachment[];
    isRentalIncomeFromProperty?: boolean
    frequency?: string | null;
    amount?: string | null;
    constructor() {
        this.isRentalIncomeFromProperty = false;
        this.frequency = "";
        this.amount = "";
        this.realAssetAttachments = [];
        this.county = "";
        this.instrumentNo = "";
        
        this.soldTransferUsers = [];
        this.soldTransferAttachments = [];
        this.soldTransferStatus = "";
        this.propertyType = '';
        this.streetAddress1 = '';
        this.state = '';
        this.country = '';
        this.zipCode = '';
        this.city = '';
        this.addressType = '';
        this.savedFrom = '';
        this.appraised = false;
        this.discription = '';
        this.value = "";
        this.parcelNo = "";
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
        this.realEstateTransfer = new RealEstateTransfer();
        this.transferees = [];
        this.isDrafted = false;
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}

export class ISurveyBankDetailsModel {
    bankName?: string;
    accountNo?: string;
    bankBalance?: string;
    savedFrom?: string;
    isDrafted?: boolean;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    bankAssetTransferring: VehicleAssetTransferring;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    constructor() {
        this.bankAssetTransferring = new VehicleAssetTransferring();
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.bankName = '';
        this.accountNo = '';
        this.bankBalance = '';
        this.isDrafted = false;
        this.savedFrom = '';
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}

export class ISurveyUnCashedDetailsModel {
    payerName?: string;
    amount?: string;
    savedFrom?: string;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    isDrafted?: boolean;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    constructor() {
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.payerName = '';
        this.amount = '';
        this.savedFrom = '';
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
        this.isDrafted = false;
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}



export class ISurveyBusinessDetailsModel {
    businessType: string;
    businessName: string;
    coOwners: string[];
    savedFrom?: string;
    value: string;
    soldTransferStatus?: string;
    soldTransferUsers?: SoldTransferUser[];
    soldTransferAttachments?: IAttachment[];
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    ownBusinessAssetTransferring: VehicleAssetTransferring;
    isDrafted?: boolean;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    constructor() {
        this.ownBusinessAssetTransferring = new VehicleAssetTransferring();
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.businessType = '';
        this.businessName = '';
        this.coOwners = '' || [];
        this.savedFrom = 'inventorySurvey';
        this.value = ''
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
        this.isDrafted = false;
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}
export class ISurveyBusinessDetailsNewlyModel {
    businessType: string;
    businessName: string;
    coOwners: string[];
    savedFrom?: string;
    value: string
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    ownBusinessAssetTransferring: VehicleAssetTransferring;
    constructor() {
        this.ownBusinessAssetTransferring = new VehicleAssetTransferring();
        this.businessType = '';
        this.businessName = '';
        this.coOwners = '' || [];
        this.savedFrom = 'newlyDiscoveredAssets';
        this.value = '';
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
    }
}

export class ISurveyInvestmentDetailsModel {
    investmentName?: string;
    accountNumber?: string;
    currentValue?: string;
    savedFrom?: string;
    numberOfStocks?: string;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    isDrafted?: boolean;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    valueAtTheOfDeath: string;
    perUnitValue: string;
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    investmentAssetTransferring: VehicleAssetTransferring;
    constructor() {
        this.investmentAssetTransferring = new VehicleAssetTransferring();
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.investmentName = '';
        this.accountNumber = '';
        this.currentValue = '';
        this.savedFrom = "newlyDiscoveredAssets";
        this.numberOfStocks = '';
        this.valueAtTheOfDeath = "";
        this.perUnitValue = "";
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
        this.isDrafted = false;
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}

export class ISurveyInsuranceDetailsModel {
    policyName?: string;
    benefitValue?: string;
    beneficiaryName?: string[];
    savedFrom?: string;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    lifeInsurancePolicyAssetTransferring: VehicleAssetTransferring;
    isDrafted?: boolean;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    constructor() {
        this.lifeInsurancePolicyAssetTransferring = new VehicleAssetTransferring();
        this.policyName = '';
        this.benefitValue = '';
        this.beneficiaryName = '' || [];
        this.savedFrom = '';
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
        this.isDrafted = false;
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}

export class ISurveyValuableDetailsModel {
    propertyName?: string;
    propertyValue?: string;
    savedFrom?: string;
    appraised?: boolean;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    valuablePersonalTransferring: VehicleAssetTransferring;
    isDrafted?: boolean;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    constructor() {
        this.valuablePersonalTransferring = new VehicleAssetTransferring();
        this.propertyName = '';
        this.propertyValue = '';
        this.savedFrom = 'newlyDiscoveredAssets';
        this.appraised = false;
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
        this.isDrafted = false;
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}

export class ISurveyExpectedDetailsModel {
    caseName?: string;
    expectedAmount?: string;
    expectedDate?: any;
    savedFrom?: string;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    isDrafted?: boolean;
    isAssetFiled?: boolean;
    filedDate?: string | null;
    constructor() {
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.caseName = '';
        this.expectedAmount = '';
        this.savedFrom = '';
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
        this.isDrafted = false;
        this.isAssetFiled = false;
        this.filedDate = null;
    }
}

export enum Frequency {
    Monthly = "Monthly",
    Quarterly = "Quarterly",
    BiYearly = "BiYearly",
    Yearly = "Yearly"
}
export class ISurveyExpectedIncomeDetailsModel {
    incomeSource?: string;
    amount?: string;
    frequency?: string;
    isDrafted?: boolean;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    soldDistribution?: SoldDistribution;
    salePending?: SalePending;
    assetTransferringStatus: string;
    constructor() {
        this.incomeSource = '';
        this.amount = '';
        this.frequency = '';
        this.isDrafted = false;
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.salePending = new SalePending();
        this.soldDistribution = new SoldDistribution();
        this.assetTransferringStatus = "";
    }
}




export class ISurveyDecedentHeirModel {

    custodians: ICustodianDetailsModel[]
    spouseDetails: ISurverySpouseDetailsModel[];
    childrens: ISurveySpouseChildernModel[];

    @CountForQuestionSurvey
    isMarried?: null;
    @CountForQuestionSurvey
    anyCustodian: boolean;
    @CountForQuestionSurvey
    anyChildren?: null;
    @CountForQuestionSurvey
    anyNonFamilyMember?: null;
    constructor() {
        this.custodians = [];
        this.anyCustodian = false;
        this.isMarried = null;
        this.anyChildren = null;
        this.anyNonFamilyMember = null;


        this.spouseDetails = new Array(new ISurverySpouseDetailsModel());;
        this.childrens = new Array(new ISurveySpouseChildernModel());;
    }
}


export class ISurverySpouseDetailsModel {
    addressType?: string;
    city?: string;
    country?: string;
    isPrimary?: boolean;
    spouseName?: string;
    zipCode?: string;
    state?: string;
    streetAddress1?: string;
    streetAddress2?: string;
    isDeceased?: boolean;
    dateOfDeath?: string;
    county?: string;
    constructor() {
        this.county = "Franklin";
        this.addressType = "";
        this.city = "",
            this.country = "US",
            this.isPrimary = false,
            this.spouseName = "",
            this.state = "OH",
            this.streetAddress1 = "",
            this.streetAddress2 = "",
            this.zipCode = "";
        this.dateOfDeath = "";
    }

}

export class ICustodianDetailsModel {
    addressType?: string;
    city?: string;
    country?: string;
    isPrimary?: boolean;
    custodianName?: string;
    zipCode?: string;
    state?: string;
    streetAddress1?: string;
    streetAddress2?: string;
    phoneNumber: string;
    childrenName: string;
    county: string;
    relationship?: string;
    constructor() {
        this.county = "Franklin";
        this.childrenName = "";
        this.phoneNumber = "";
        this.addressType = "";
        this.city = "",
            this.country = "US",
            this.isPrimary = false,
            this.custodianName = "",
            this.state = "",
            this.streetAddress1 = "",
            this.streetAddress2 = "",
            this.zipCode = "",
            this.relationship = "";
    }

}


export class ISurveySpouseChildernModel {
    parent?: string;
    childrenName?: string;
    phoneNo?: string;
    dateOfBirth?: any;
    isDeceased?: boolean;
    isChildOfSpouse?: boolean;
    streetAddress1?: string;
    streetAddress2?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    city?: string;
    addressType?: string;
    isPrimary?: boolean;
    isBenefiaciary?: boolean;
    isFamilyMember?: boolean | null;
    relationship?: string;
    isMinor: boolean;
    county: string;
    isCharitableTrust?: boolean | null;
    otherRelationship?: string;
    openingSurveyWaiver?: OpeningSurveyWaiver | null;
    inventorySurveyWaiver?: InventorySurveyWaiver | null;
    accountingSurveyWaiver?: AccountingSurveyWaiver | null;


    constructor() {
        this.openingSurveyWaiver = new OpeningSurveyWaiver();
        this.inventorySurveyWaiver = new InventorySurveyWaiver();
        this.accountingSurveyWaiver = new AccountingSurveyWaiver();
        this.county = "Franklin";
        this.isMinor = false;
        this.parent = "";
        this.otherRelationship = "";
        this.childrenName = "",
            this.phoneNo = "",
            this.dateOfBirth = null,
            this.isDeceased = false,
            this.isChildOfSpouse = false,
            this.streetAddress1 = "",
            this.streetAddress2 = "",
            this.state = "OH",
            this.country = "US",
            this.zipCode = "",
            this.city = "",
            this.addressType = "",
            this.isPrimary = false,
            this.isBenefiaciary = false,
            this.relationship = ""
        this.isFamilyMember = null,
            this.isCharitableTrust = null
    }
}


export class InventorySurveyWaiver {

    constructor() {
        this.isWaiverOfNoticeOfHearing = false;
    }
    isWaiverOfNoticeOfHearing?: boolean | null;
}


export class AccountingSurveyWaiver {

    constructor() {
        this.isPersonalPropertyDistributes = false;
        this.isRealPropertyTransferreds = false;
    }
    isPersonalPropertyDistributes?: boolean | null;
    isRealPropertyTransferreds?: boolean | null;
}

export class OpeningSurveyWaiver {

    constructor() {
        this.isDecedentLeaveAWill = false;
        this.isWaiverOfNotice = false;
        this.isWaiverOfNoticeOfProbateWill = false;
        this.isWaiverOfRightToAdminister = false;
    }
    isWaiverOfNotice?: boolean | null;
    isWaiverOfRightToAdminister: boolean | null;
    isWaiverOfNoticeOfProbateWill: boolean | null;
    isDecedentLeaveAWill: boolean | null;

}
export class IPersonModel {
    id: string;
    firstName?: string;
    lastName: string;
    middleName: string;
    city: string;
    primaryPhoneNumber: string;
    country: string;
    emailAddress: string;
    streetAddress: string;
    state: string;
    zipCode: string;
    openingSurvey: ISurveyModel
    client?: string;
    county?: string
    dateOfBirth: string;
    postalOffice: string;
    constructor() {
        this.postalOffice = "";
        this.county = "";
        this.id = '';
        this.firstName = '';
        this.lastName = '';
        this.middleName = '';
        this.city = '';
        this.primaryPhoneNumber = '';
        this.country = '';
        this.emailAddress = '';
        this.streetAddress = '';
        this.state = '';
        this.zipCode = '';
        this.openingSurvey = new ISurveyModel();
        this.dateOfBirth = "";
    }
}


export class IS3BucketModel {
    constructor() {
        this.accessKeyID = "";
        this.secretAccessKey = "";
        this.region = "";
        this.bucketName = "";
    }
    accessKeyID: string;
    secretAccessKey: string;
    region: string;
    bucketName: string;
}
export class IMatterModel {
    id: string;
    matterType?: string;
    matterName?: string;
    status?: string;
    IsArchive?: boolean;
    attorneyId?: string;
    courtId?: string;
    matterId?: string;
    caseNumber: string;
    courtName: string;
    stage: string;
    openingSurvey: ISurveyModel
    client?: IPersonModel;
    inventorySurvey: IInventorySurveyModel;
    accountingSurvey: AccountingSurvey;
    inventorySurveyFillingDate: string;
    constructor() {
        this.inventorySurveyFillingDate = "";
        this.stage = "";
        this.id = '';
        this.matterType = '';
        this.matterName = '';
        this.status = '';
        this.IsArchive = false;
        this.attorneyId = '';
        this.courtId = '';
        this.matterId = '';
        this.caseNumber = '';
        this.courtName = '';

        this.openingSurvey = new ISurveyModel();
        this.client = new IPersonModel();
        this.inventorySurvey = new IInventorySurveyModel();
        this.accountingSurvey = new AccountingSurvey();
    }
}


export class IInventorySurveyModel {
    isTermAndConditionAccepted: boolean;
    id: string;
    typeName?: string;
    documentKey?: string;
    contactInformation: ISurveyContactInformationModel;
    additionalAsset: IInventorySurveyAdditionalAssetModel;
    decedentDept: IInventorySurveyDecedentDeptModel;
    inventoryClientDetails: ISurveyInventoryClientDetail;
    documents: IAttachment[];

    constructor() {
        this.isTermAndConditionAccepted = false;
        this.id = '';
        this.typeName = '';
        this.documentKey = '';
        this.contactInformation = new ISurveyContactInformationModel();
        this.additionalAsset = new IInventorySurveyAdditionalAssetModel();
        this.decedentDept = new IInventorySurveyDecedentDeptModel();
        this.inventoryClientDetails = new ISurveyInventoryClientDetail();
        this.documents = [];
    }
}


export class IInventorySurveyAdditionalAssetModel {

    additionalInvestmentsString: string;
    additionalVehicalsString: string;
    additionalRealEstatesString: string;
    additonalBanksString: string;
    additonalUncashedChecksString: string;
    additonalBusinessesString: string;
    additionalLifeInsurancesString: string;
    additionalValuablePropertiesString: string;
    additionalExpectedMoneyString: string;

    anyMorePaidVehical: boolean | null;
    additionalVehicals: boolean | null;
    anyMoreRealEstate: boolean | null;
    anyUnpaidAutoLoan: boolean | null;

    anyMoreJointBankAccount: boolean | null;
    anyMoreUncashedChecks: boolean | null;
    anyMoreOwnBusiness: boolean | null;
    anyMoreInvestments: boolean | null;
    anyMoreLifeInsurancePolicies: boolean | null;
    anyMoreValuableProperty: boolean | null;
    anyMoreExpectedMoney: boolean | null;
    anyPersonWhoReimburseFuneral: boolean | null;
    anyUnpaidMedicalBills: boolean | null;
    anyUnpaidMortgages: boolean | null;
    anyUnpaidCreditCardBills: boolean | null;
    anyUnpaidUtilityBills: boolean | null;

    additionalRealEstates: RealEstateDetail[];
    additonalBanks: BankDetail[];
    additonalUncashedChecks: UncashedCheckDetail[];
    additionalInvestments: InvestmentDetail[];
    additionalLifeInsurances: LifeInsurancePolicy[];
    additionalValuableProperties: ValuablePersonalProperty[];
    additionalExpectedMoney: ExpectedMoneyDetail[];

    constructor() {

        this.additionalInvestmentsString = "";
        this.additionalVehicalsString = "";
        this.additionalRealEstatesString = "";
        this.additonalBanksString = "";
        this.additonalUncashedChecksString = "";
        this.additonalBusinessesString = "";
        this.additionalLifeInsurancesString = "";
        this.additionalValuablePropertiesString = "";
        this.additionalExpectedMoneyString = "";


        this.anyUnpaidUtilityBills = null;
        this.anyUnpaidCreditCardBills = null;
        this.anyMorePaidVehical = null;
        this.additionalVehicals = null;
        this.anyMoreRealEstate = null;
        this.anyMoreJointBankAccount = null;
        this.anyMoreUncashedChecks = null;
        this.anyMoreOwnBusiness = null;
        this.anyMoreInvestments = null;
        this.anyMoreValuableProperty = null;
        this.anyMoreLifeInsurancePolicies = null;
        this.anyMoreExpectedMoney = null;
        this.anyPersonWhoReimburseFuneral = null;
        this.anyUnpaidMedicalBills = null;
        this.anyUnpaidMortgages = null;
        this.anyUnpaidAutoLoan = null;

        this.additionalRealEstates = new Array(new RealEstateDetail());
        this.additonalBanks = new Array(new BankDetail());
        this.additonalUncashedChecks = new Array(new UncashedCheckDetail());
        this.additionalInvestments = new Array(new InvestmentDetail());
        this.additionalLifeInsurances = new Array(new LifeInsurancePolicy());
        this.additionalValuableProperties = new Array(new ValuablePersonalProperty());
        this.additionalExpectedMoney = new Array(new ExpectedMoneyDetail())

    }
}


export class RealEstateDetail {
    PropertyType: PropertyType;
    appraised: string;
    constructor() {
        this.appraised = '';
        this.PropertyType = PropertyType.Commercial;
    }
}

export enum PropertyType {
    Commercial,
    Residential,
    Undeveloped
}

export class BankDetail {
    bankName: string;
    accountNo: string;
    bankBalance: string;
    constructor() {
        this.bankName = "";
        this.accountNo = "";
        this.bankBalance = "";
    }

}

export class UncashedCheckDetail {
    PayerName: string;
    Amount: string;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    constructor() {
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.Amount = "";
        this.PayerName = "";
    }
}



export enum BusinessType {
    Partnership,
    Corporation,
    BusinessInterests
}


export class InvestmentDetail {
    InvestmentName: string;
    AccountNumber: string;
    CurrentValue: string;
    NumberOfStocks: string;
    valueAtTheOfDeath: string;
    perUnitValue: string;
    constructor() {
        this.InvestmentName = "";
        this.AccountNumber = "";
        this.CurrentValue = "";
        this.NumberOfStocks = "";
        this.valueAtTheOfDeath = "";
        this.perUnitValue = "";
    }
}


export class LifeInsurancePolicy {
    PolicyName: string;
    BenefitValue: string;
    BeneficiaryName: any;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];

    constructor() {
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.PolicyName = "";
        this.BenefitValue = "";
    }
}


export class ValuablePersonalProperty {
    PropertyName: string;
    PropertyValue: string;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    constructor() {
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.PropertyName = "";
        this.PropertyValue = "";
    }
}


export class ExpectedMoneyDetail {
    ExpectedAmount: string;
    CaseName: string;
    soldTransferStatus?: string;
    soldTransferUsers: SoldTransferUser[];
    soldTransferAttachments: IAttachment[];
    constructor() {
        this.soldTransferStatus = "";
        this.soldTransferAttachments = [];
        this.soldTransferUsers = [];
        this.CaseName = "";
        this.ExpectedAmount = "";
    }
}




export class IInventorySurveyDecedentDeptModel {
    estimatedAmount: string;
    anyMoreRealEstate: boolean | null;
    @CountForQuestionSurvey
    anyPersonWhoReimburseFuneral: boolean | null | string;
    @CountForQuestionSurvey
    wasDeceasedOnMedicaid: boolean | null | string;
    @CountForQuestionSurvey
    anyUnpaidMortgages: boolean | null;
    @CountForQuestionSurvey
    anyUnpaidPropertyTaxes: boolean | null;
    @CountForQuestionSurvey
    anyUnpaidAutoLoan: boolean | null;
    @CountForQuestionSurvey
    anyUnpaidMedicalBills: boolean | null;
    @CountForQuestionSurvey
    anyUnpaidCreditCardBills: boolean | null;
    @CountForQuestionSurvey
    anyUnpaidUtilityBills: boolean | null;
    @CountForQuestionSurvey
    anyUnpaidPersonalLoan: boolean | null;
    @CountForQuestionSurvey
    anyOwesIRSBackTax: boolean | null;
    @CountForQuestionSurvey
    anyOwesUnpaidCourtJudgments: boolean | null;
    @CountForQuestionSurvey
    anyPendingLawsuits: boolean | null;
    @CountForQuestionSurvey
    owesAnyUnpaidChildSupport: boolean | null;
    @CountForQuestionSurvey
    anyOtherDebt: boolean | null;

    personDetailWhoReimburses: PersonDetailWhoReimburseFuneral[];
    unpaidMortgages: UnpaidPropertyTaxDetail[];
    unpaidPropertyTaxes: UnpaidPropertyTaxDetail[];
    autoLoans: AutoLoan[];
    medicalProviders: MedicalProviders[];
    creditCardBills: CreditCardBills[];
    utilityBills: UtilityBills[];
    personalLoans: PersonalLoans[];
    unpaidJudgments: OwesUnpaidJudgments[];
    pendingLawsuits: OwesUnpaidJudgments[];
    childSupports: ChildSupportDetail[];
    otherDebts: OtherDebts[];
    irsBackTaxes: IRSData[];
    constructor() {
        this.estimatedAmount = "";
        this.anyPersonWhoReimburseFuneral = null;
        this.wasDeceasedOnMedicaid = null;
        this.anyUnpaidMortgages = null;
        this.anyUnpaidPropertyTaxes = null;
        this.anyUnpaidAutoLoan = null;
        this.anyUnpaidMedicalBills = null;
        this.anyUnpaidCreditCardBills = null;
        this.anyUnpaidUtilityBills = null;
        this.anyUnpaidPersonalLoan = null;
        this.anyOwesIRSBackTax = null;
        this.anyOwesUnpaidCourtJudgments = null;
        this.anyPendingLawsuits = null;
        this.owesAnyUnpaidChildSupport = null;
        this.anyOtherDebt = null;
        this.anyMoreRealEstate = null;

        this.personDetailWhoReimburses = new Array(new PersonDetailWhoReimburseFuneral());
        this.unpaidMortgages = new Array(new UnpaidPropertyTaxDetail());
        this.unpaidPropertyTaxes = new Array(new UnpaidPropertyTaxDetail());
        this.autoLoans = new Array(new AutoLoan());
        this.medicalProviders = new Array(new MedicalProviders());
        this.creditCardBills = new Array(new CreditCardBills());
        this.utilityBills = new Array(new UtilityBills());
        this.personalLoans = new Array(new PersonalLoans());
        this.unpaidJudgments = new Array(new OwesUnpaidJudgments());
        this.pendingLawsuits = new Array(new OwesUnpaidJudgments());
        this.childSupports = new Array(new ChildSupportDetail());
        this.otherDebts = new Array(new OtherDebts());
        this.irsBackTaxes = new Array(new IRSData());

    }

}


export class PersonDetailWhoReimburseFuneral {
    name: string;
    amount: string;
    constructor() {
        this.name = "";
        this.amount = "";
    }
}



export class UnpaidPropertyTaxDetail {
    balanceOwed: string;
    streetAddress1: string;
    state: string;
    country: string;
    zipCode: string;
    city: string;
    addressType: string;
    isPrimary: boolean;
    county: string;
    constructor() {
        this.county = "";
        this.balanceOwed = "";
        this.streetAddress1 = "";
        this.state = "";
        this.country = "";
        this.zipCode = "";
        this.city = "";
        this.addressType = "";
        this.isPrimary = false;
    }

}


export class AutoLoan {
    autoName: string;
    year: string;
    make: string;
    model: string;
    amountOwed: string;
    constructor() {
        this.autoName = "";
        this.year = "";
        this.make = "";
        this.amountOwed = "";
        this.model = "";
    }
}


export class MedicalProviders {
    providerName: string;
    amount: string;
    constructor() {
        this.providerName = "";
        this.amount = "";
    }
}


export class CreditCardBills {
    cardName: string;
    balanceOwed: string;
    constructor() {
        this.cardName = "";
        this.balanceOwed = "";
    }
}


export class UtilityBills {
    utilityName: string;
    amountOwed: string;
    constructor() {
        this.utilityName = "";
        this.amountOwed = "";
    }
}


export class IRSData {
    description: string;
    owesIRSBackTaxAmount: string;
    constructor() {
        this.owesIRSBackTaxAmount = "";
        this.description = "";
    }
}

export class PersonalLoans {
    name: string;
    loanAmount: string;
    constructor() {
        this.name = "";
        this.loanAmount = "";
    }
}

export class OwesUnpaidJudgments {
    CourtCase: string;
    CourtName: string;
    AmountOwe: string;
    judgmentAmountFee: string;
    constructor() {
        this.CourtCase = "";
        this.CourtName = "";
        this.AmountOwe = "";
        this.judgmentAmountFee = "";
    }
}


export class ChildSupportDetail {
    estimatedAmount: string;
    personOwed: string;
    childName: string;
    constructor() {
        this.estimatedAmount = "";
        this.personOwed = "";
        this.childName = "";
    }
}

export class OtherDebts {
    creditorName: string;
    amount: string;
    constructor() {
        this.creditorName = "";
        this.amount = "";
    }
}

export class applicantOffersAttachedBondList{
    amount:string;
    bondDate:string;
     constructor() {
        this.amount = "";
        this.bondDate = "";
    }
}

function CountForQuestionSurvey(target: any, propertyKey: string) {
    Reflect.defineMetadata('CountForQuestionSurvey', true, target, propertyKey);
}
export class ISurveyOpeningClientDetail {
    constructor() {
        this.inventorySurveyFillingDate = "";
        this.realProperty = '';
        this.isRealPropertyAuto = false;
        this.title = '';
        this.didNotLeaveWill = false;
        this.isAttachedSupplementalApplication = false;
        this.isListIncludePersons = false;
        this.personalProperty = '';
        this.annualRealPropertyRentals = '';
        this.subTotal = '';
        this.applicantOweEstate = '';
        this.estateOweApplicant = '';
        this.isTrustCompanyDulyQualified = false;
        this.isEntitledTheEntireNetProceedOfEstate = false;
        this.doesApplicantOfferAttachedBondInAmountOfManual = false;
        this.isWillAdmittedToCourt = false;
        this.isSupplementalApplicationAttached = false;
        this.isBondDispensedByWill = false;
        this.isBondDispensedByLaw = false;
        this.isPersonEntitledToAdminister = '' || [];
        this.waiversOfNoticeOfProbateOfWill = '' || [];
        this.isApplicantCompanyInOhio = false;
        this.subTotalPersonaltyRentals = '';
        this.isApplicantOffersAttachedBondTxt = '';
        this.totalEstimatedEstate = '';
        this.willContainsCharitableTrust = false;
        this.hearingOnApplicationDate = "";
        this.hearingOnApplicationAMPM = "";
        this.hearingOnApplicationTime = "";
        this.IsMultipleLowestValuedVehical = false;

        this.haveWaivedNoticeOfWill = false;
        this.haveNotBeenNotified = false;
        this.isReceivedNoticeOfAdmission = false;
        this.haveBeenNotified = false;
        this.evidenceOfNotification = false;
        this.isLowestValueVehicle = false;

        this.doesApplicantOfferAttachedBondInAmountOfDefault = false;
        this.doesApplicantOfferAttachedBondInAmountOfAuto = false;
        this.surety = '';
        this.waiverDetails = [];
        this.willAdmissionDate = null;

        this.personalPropertyAuto = false;

        this.isCopyOfScheduleOfAssets = false;
        this.isScheduleOfAnyOtherRealProperty = false;
        this.isSpouseOfDecedent = false;

        this.applicationToProbateWill = null;
        this.applicationToFileWillForRecord = null;
        this.applicationToAdmitLostWillToProbate = null;
        this.lastWillAndTestament = null;
        this.lastWillAndTestamentDate = null;
        this.lastWillAndTestamentPages = null;
        this.oneOrMoreCodicils = null;
        this.oneOrMoreCodicilsDate = null;
        this.oneOrMoreCodicilsPages = null;
        this.iWillPresentTheOriginalUnalteredDocuments = null;
        this.documentsListedAboveAreNowPhysicallyPresent = null;
        this.decedentsOriginalLastWillIsLost = null;
        this.applicantOffersAttachedBondList = new applicantOffersAttachedBondList();
    }

    applicationToProbateWill: boolean | null
    applicationToFileWillForRecord: boolean | null
    applicationToAdmitLostWillToProbate: boolean | null
    lastWillAndTestament: boolean | null
    lastWillAndTestamentDate: string | null
    lastWillAndTestamentPages: number | null
    oneOrMoreCodicils: boolean | null
    oneOrMoreCodicilsDate: string | null
    oneOrMoreCodicilsPages: number | null
    iWillPresentTheOriginalUnalteredDocuments: boolean | null
    documentsListedAboveAreNowPhysicallyPresent: boolean | null
    decedentsOriginalLastWillIsLost: boolean | null
    @CountForQuestionSurvey
    public inventorySurveyFillingDate: string
    public IsMultipleLowestValuedVehical: boolean;
    public isLowestValueVehicle: boolean;
    @CountForQuestionSurvey
    public evidenceOfNotification: boolean | null;
    @CountForQuestionSurvey
    public haveBeenNotified: boolean | null;
    @CountForQuestionSurvey
    public haveNotBeenNotified: boolean | null;
    @CountForQuestionSurvey
    public haveWaivedNoticeOfWill: boolean | null;
    @CountForQuestionSurvey
    public isReceivedNoticeOfAdmission: boolean | null;
    public willContainsCharitableTrust: boolean;
    public isListIncludePersons: boolean;
    @CountForQuestionSurvey
    public isAttachedSupplementalApplication: boolean
    public isTrustCompanyDulyQualified: boolean;
    public isEntitledTheEntireNetProceedOfEstate: boolean;
    //@CountForQuestionSurvey
    public doesApplicantOfferAttachedBondInAmountOfManual: boolean;
    public doesApplicantOfferAttachedBondInAmountOfDefault: boolean
    public doesApplicantOfferAttachedBondInAmountOfAuto: boolean;
    @CountForQuestionSurvey
    public isWillAdmittedToCourt: boolean | null;
    public isSupplementalApplicationAttached: boolean;
    public isBondDispensedByWill: boolean | null;
    public isBondDispensedByLaw: boolean;
    public isApplicantCompanyInOhio: boolean;
    public applicantOweEstate: string;
    public estateOweApplicant: string;
    @CountForQuestionSurvey
    public didNotLeaveWill: boolean;
    @CountForQuestionSurvey
    public title: string;
    @CountForQuestionSurvey
    hearingOnApplicationDate: string | null;
    hearingOnApplicationAMPM: string;

    hearingOnApplicationTime: string | null;
    @CountForQuestionSurvey
    realProperty: string;
    public isRealPropertyAuto: boolean;
    totalEstimatedEstate: string;
    @CountForQuestionSurvey
    personalProperty: string;
    @CountForQuestionSurvey
    annualRealPropertyRentals: string;
    subTotal: string;

    isPersonEntitledToAdminister: string[];
    waiversOfNoticeOfProbateOfWill: string[];
    subTotalPersonaltyRentals: string;
    isApplicantOffersAttachedBondTxt: string | null;
    surety: string;
    personalPropertyAuto: boolean;

    waiverDetails: WaiverOfNoticeDetail[];

    willAdmissionDate: string | null;

    isCopyOfScheduleOfAssets: boolean;
    isScheduleOfAnyOtherRealProperty: boolean;
    isSpouseOfDecedent: boolean;
    applicantOffersAttachedBondList: applicantOffersAttachedBondList;
}




export class WaiverOfNoticeDetail {
    constructor() {
        this.childrenName = "";
        this.address = "";
        this.city = "";
        this.state = "";
        this.zipCode = "";
        this.county = "";
        this.relationShip = "";
    }
    relationShip?: string;
    county: string;
    childrenName: string;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
}


export class ISurveyInventoryClientDetail {
    constructor() {
        this.isMultipleLowestValuedVehical = false;
        this.isLowestValueVehicle = null;
        this.tangiblePersonalProperty = '';
        this.inTangiblePersonalProperty = '';
        this.ohioEstateTaxReturn = null;
        this.willNotBeFilled = null;
        this.willNotBeFilledTxt = '';
        this.isFiduciaryAlsoSurvivingSpouse = null;
        this.isSaleBeforeExpirationTime = null;
        this.isSaleBeforeExpirationTimeTxt = '';
        this.survivingSpouseConsent = null;
        this.survivingSpouseConsentTxt = '';
        this.propertyIsNotPerishable = null;
        this.propertyIsNotPerishableTxt = '';
        this.fiduciaryFurtherState = null;
        this.fiduciaryFurtherStateTxt = '';
        this.anySpecialAllegation = null;
        this.fiduciarySignature = null;
        this.undersignedBeingDecedentSpouse = null;
        this.undersignedBeingDecedentSpouseTxt = '';
        this.scheduleOfPersonalPropertyForSale = null;
        this.isFiduciaryAuthorizeToSell = null;
        this.isFiduciaryAuthorizeToSellTxt = '';
        this.asSetForthInApplication = null;
        this.hasNotExpiredTime = null;
        this.hasNotExpiredTimeTxt = '';
        this.powerOfSaleConsentedHereinIsGeneral = null;
        this.powerOfSaleConsentedHereinIsGeneralTxt = '';
        this.powerOfSaleConsentedHereinIsLimited = null;
        this.powerOfSaleConsentedHereinIsLimitedTxt = '';
        this.inCertificateOftransferNo = null;
        this.inCertificateOftransferNoTxt = '';
        this.realEstate = '';
        this.automobileValues = '' || [];
        this.isApplicantOffersAttachedBondTxt = '';
        this.assetsItems = '' || [];
        this.schedulerPersonalPropertyList = '' || [];
        this.isSaleBeforeExpirationTime = null;
        this.survivingSpouseConsent = null;
        this.additionalBond = '';
        this.hearingOnApplicationDate = "";
        this.medicaidOnApplicationDate = "";
        this.hearingOnAssetApplicationTime = "";
        this.hearingOnAssetApplicationDate = "";
        this.courtOrderCheck = null
        this.courtOrderLists = new CourtOrderLists();
        this.fillingOfInventory = "";
        this.waiverOfNoticeOfHearing = [];
        this.transferPersonList = [];

        this.doesTangiblePersonalPropertyInAmountOfManual = false;
        this.doesTangiblePersonalPropertyInAmountOfAuto = false;
        this.doesInTangiblePersonalPropertyInAmountOfManual = false;
        this.doesInTangiblePersonalPropertyInAmountOfAuto = false;
        this.doesRealEstatePropertyInAmountOfManual = false;
        this.doesRealEstatePropertyInAmountOfAuto = false;

        this.doesApplicantOfferAttachedBondInAmountOfManual = false;
        this.doesApplicantOfferAttachedBondInAmountOfAuto = false;
        this.doesApplicantOfferAttachedBondInAmountOfDefault = false;
        this.doesVehicleTransferedWithSpouse = null;

        this.allowanceAmountForSurvivingManual = false;
        this.allowanceAmountForSurvivingAuto = false;
        this.allowanceAmountForSurvivingSpouse = "";

        this.isCopyOfScheduleOfAssets = false;
        this.isScheduleOfAnyOtherRealProperty = false;
        this.isSpouseOfDecedent = false;
        this.applicantOffersAttachedBondList = [];

    }
    @CountForQuestionSurvey
    allowanceAmountForSurvivingSpouse: string | null;
    allowanceAmountForSurvivingManual?: boolean | null

    allowanceAmountForSurvivingAuto?: boolean | null
    doesTangiblePersonalPropertyInAmountOfManual: boolean;
    doesTangiblePersonalPropertyInAmountOfAuto: boolean;
    doesInTangiblePersonalPropertyInAmountOfManual: boolean;
    doesInTangiblePersonalPropertyInAmountOfAuto: boolean;
    doesRealEstatePropertyInAmountOfManual: boolean;
    doesRealEstatePropertyInAmountOfAuto: boolean;
    doesApplicantOfferAttachedBondInAmountOfManual: boolean;
    doesApplicantOfferAttachedBondInAmountOfAuto: boolean;
    doesApplicantOfferAttachedBondInAmountOfDefault: boolean;
    @CountForQuestionSurvey
    doesVehicleTransferedWithSpouse: boolean | null;

    isMultipleLowestValuedVehical: boolean | null;
    @CountForQuestionSurvey
    isLowestValueVehicle: boolean | null;
    hearingOnAssetApplicationDate: string;
    hearingOnAssetApplicationTime: string;
    medicaidOnApplicationDate: string;
    @CountForQuestionSurvey
    hearingOnApplicationDate: string;
    schedulerPersonalPropertyList: SchedulePersonalProperty[];
    isApplicantOffersAttachedBondTxt: string;
    isCopyOfScheduleOfAssets: boolean;
    isScheduleOfAnyOtherRealProperty: boolean;
    isSpouseOfDecedent: boolean;
    automobileValues: string[];
    @CountForQuestionSurvey
    realEstate: string;
    @CountForQuestionSurvey
    tangiblePersonalProperty: string;
    @CountForQuestionSurvey
    inTangiblePersonalProperty: string;
    ohioEstateTaxReturn: boolean | null;
    willNotBeFilled: boolean | null;
    willNotBeFilledTxt: string;
    @CountForQuestionSurvey
    isFiduciaryAlsoSurvivingSpouse: boolean | null;
    assetsItems: AssetsItems[];
    courtOrderLists!: CourtOrderLists;

    isSaleBeforeExpirationTime: boolean | null;
    isSaleBeforeExpirationTimeTxt: string;

    survivingSpouseConsent: boolean | null;
    survivingSpouseConsentTxt: string;

    propertyIsNotPerishable: boolean | null;
    propertyIsNotPerishableTxt: string;
    courtOrderCheck: boolean | null;
    fiduciaryFurtherState: boolean | null;
    fiduciaryFurtherStateTxt: string;
    anySpecialAllegation: boolean | null;
    fiduciarySignature: boolean | null;
    undersignedBeingDecedentSpouse: boolean | null;
    undersignedBeingDecedentSpouseTxt: string;
    scheduleOfPersonalPropertyForSale: boolean | null;
    isFiduciaryAuthorizeToSell: boolean | null;
    isFiduciaryAuthorizeToSellTxt: string;
    asSetForthInApplication: boolean | null;
    hasNotExpiredTime: boolean | null;
    hasNotExpiredTimeTxt: string;
    @CountForQuestionSurvey
    powerOfSaleConsentedHereinIsGeneral: boolean | null;
    powerOfSaleConsentedHereinIsGeneralTxt: string;
    powerOfSaleConsentedHereinIsLimited: boolean | null;
    powerOfSaleConsentedHereinIsLimitedTxt: string;
    @CountForQuestionSurvey
    inCertificateOftransferNo: boolean | null;
    inCertificateOftransferNoTxt: string;
    @CountForQuestionSurvey
    additionalBond: string;

    fillingOfInventory: string;
    waiverOfNoticeOfHearing: string[];
    transferPersonList: string[];
    applicantOffersAttachedBondList: applicantOffersAttachedBondList[];
}

export class SchedulePersonalProperty {
    constructor() {
        this.item = '';
        this.salesMethod = '';
        this.price = '';
        this.payment = '';
    }
    item: string;
    salesMethod: string;
    price: string;
    payment: string;
}

export class AssetsItems {
    constructor() {
        this.appraised = '';
        this.item = '';
        this.value = '';
    }
    appraised: string;
    item: string;
    value: string;
}


export class CourtOrderLists {

    constructor() {
        this.accountOfTermination = false;
        this.finalAccountOfTerminationText = '';
        this.finalAccountOfTermination = false;
        this.applicationIsDenied = false;
        this.decedentProvideHeir = false;
    }
    finalAccountOfTerminationText: string
    accountOfTermination?: boolean | null;
    finalAccountOfTermination?: boolean | null;
    applicationIsDenied?: boolean | null;
    decedentProvideHeir?: boolean | null;

}


export class DropDownClass {
    constructor() {
        this.optionName = "";
        this.value = "";
        this.index = 0;
        this.relationship = "";
    }
    relationship: string;
    optionName: string
    value?: string;
    index: number
}

export class FileModel {
    constructor() {
        this.Location = '';
        this.key = '';
        this.eTag = '';
        this.extension = '';
        this.fileName = '';
        this.originalName = '';
    }
    Location?: string;
    key: string;
    eTag: string;
    extension: string;
    fileName: string;
    originalName: string;
}

export class AccountingSurvey {
    constructor() {
        this.isTermAndConditionAccepted = false;
        this.userInterview = new ASUserInterview();
        this.newlyDiscoveredIncomes = new NewlyDiscoveredIncome();
        this.documentKey = "";
        this.disbursements = new Disbursement();
        this.receipts = new ReceiptData();
        this.documents = [];
    }
    receipts: ReceiptData;
    documentKey?: string;
    isTermAndConditionAccepted: boolean;
    userInterview: ASUserInterview;
    newlyDiscoveredIncomes: NewlyDiscoveredIncome;
    disbursements: Disbursement;
    documents: IAttachment[];

}

export class ASUserInterview {
    constructor() {
        this.fiduciaryAccountPeriods = new FiduciaryAccountPeriod();
        this.attorneyFees = [];
        this.fiduciaryFees = [];
        this.reimbursementForCosts = [];
        this.beneficiaryNameWhoseUnkonwAddress = [];
        this.beginingBalance = "";
        this.isAccountProviouslyFilled = false;
        this.accountPreviouslyFilleds = [];
        this.hasBeginingBalance = false;
        this.isRemainingBalanceInFiduciaryHandAuto = true;
        this.remainingBalanceInFiduciaryHand = "";
        this.anyReimbursementForCost = false;
        this.anyBeneficiaryNameWhoseUnkonwAddress = false;
        this.hasReviewAllClaimByTrustee = false;
        this.fiduciaryHasReviewedTheDocketOfCase = false;
        this.beneficialInterest = "";
        this.attorneyFeeInTheAmount = "";
        this.costsForReimbursement = "";
        this.paidStatutoryFiduciaryFee = "";
        this.paidStatutoryFiduciaryFeeInTheSumOf = "";
        this.beneficiaryListOfSpecificBequest = [];
        this.beneficiaryListOfSpecificBequestPerson = [];
        this.waiverPersonList = [];
        this.noticeOfHearingOnAccountData = new NoticeOfHearingOnAccountData();
        this.haveCertificateOfTerminationAttorneyFee = false;
        this.isBeneficiaryShare = false;
        this.beneficiaryShareDetailList = [];
        this.waivedByCounselOfRecordForAttorney = false;
        this.paidToCounselOfRecordForAttorney = false;
        this.paidToCounselOfRecordAmountForAttorney = "";
        this.haveCertificateOfTerminationFiduciaryFee = false;
        this.waivedByCounselOfRecordForFiduciary = false;
        this.paidToCounselOfRecordForFiduciary = false;
        this.paidToCounselOfRecordAmountForFiduciary = "";
        this.legateesDeviseesHeirs = [];
        this.extendEstateAdministrationSixMonth = false;
        this.extendEstateAdministrationSixMonthText = "";
        this.noticeToExtendAdministrationBeyondSixMonths = false;
        this.commencedProceedingContesting = false;
        this.filedElectionAgainstWill = false;
        this.executorIsParty = false;
        this.estateIsInsolvent = false;
        this.noneOfTheAbove = false;
        this.thatNoPersonalProperty = false;
        this.thatIhaveAssets = false;
        this.reasonForEstateStillPending = "";
        this.isAttorney = false;
        this.isGuradian = false;
        this.isTrustee = false;
        this.isFiduciary = false;
        this.magistrateOrderMode = 'auto';
        this.isMagistrateOrderManual = true;
        this.isMagistrateOrderAuto = false;
        this.magistrateOrderDetailList = [];
        this.fiduciaryFee = "";
        this.fiduciaryCost = "";
    }
    beneficiaryListOfSpecificBequest: string[];
    @CountForQuestionSurvey
    beneficiaryListOfSpecificBequestPerson: string[];
    waiverPersonList?: string[];
    paidStatutoryFiduciaryFeeInTheSumOf?: string;
    paidStatutoryFiduciaryFee?: string;
    costsForReimbursement?: string;
    attorneyFeeInTheAmount?: string;
    beneficialInterest?: string;
    fiduciaryHasReviewedTheDocketOfCase?: boolean;
    @CountForQuestionSurvey
    hasReviewAllClaimByTrustee?: boolean;
    @CountForQuestionSurvey
    anyBeneficiaryNameWhoseUnkonwAddress?: boolean;
    @CountForQuestionSurvey
    anyReimbursementForCost?: boolean;
    remainingBalanceInFiduciaryHand?: string;
    @CountForQuestionSurvey
    isRemainingBalanceInFiduciaryHandAuto?: boolean;
    @CountForQuestionSurvey
    hasBeginingBalance?: boolean;
    accountPreviouslyFilleds: AccountPreviouslyFilled[];
    fiduciaryAccountPeriods: FiduciaryAccountPeriod;
    noticeOfHearingOnAccountData: NoticeOfHearingOnAccountData;
    attorneyFees: AttorneyFees[];
    fiduciaryFees: FiduciaryFees[];
    reimbursementForCosts: ReimbursementForCost[];
    beneficiaryNameWhoseUnkonwAddress: string[];
    beginingBalance?: string | number;
    @CountForQuestionSurvey
    isAccountProviouslyFilled?: boolean;
    @CountForQuestionSurvey
    haveCertificateOfTerminationAttorneyFee?: boolean;
    @CountForQuestionSurvey
    isBeneficiaryShare?: boolean;
    beneficiaryShareDetailList: BeneficiaryShareDetailList[];
    waivedByCounselOfRecordForAttorney?: boolean;
    paidToCounselOfRecordForAttorney?: boolean;
    paidToCounselOfRecordAmountForAttorney?: string;
    @CountForQuestionSurvey
    haveCertificateOfTerminationFiduciaryFee?: boolean;
    waivedByCounselOfRecordForFiduciary?: boolean;
    paidToCounselOfRecordForFiduciary?: boolean;
    paidToCounselOfRecordAmountForFiduciary?: string;
    legateesDeviseesHeirs?: string[];
    @CountForQuestionSurvey
    extendEstateAdministrationSixMonth?: boolean;
    extendEstateAdministrationSixMonthText?: string;
    @CountForQuestionSurvey
    noticeToExtendAdministrationBeyondSixMonths?: boolean;
    commencedProceedingContesting?: boolean;
    filedElectionAgainstWill?: boolean;
    executorIsParty?: boolean;
    estateIsInsolvent?: boolean;
    noneOfTheAbove?: boolean;
    thatNoPersonalProperty?: boolean;
    thatIhaveAssets?: boolean;
    @CountForQuestionSurvey
    reasonForEstateStillPending?: string;
    isAttorney?: boolean;
    isGuradian?: boolean;
    isTrustee?: boolean;
    isMagistrateOrderManual?: boolean | null;
    isMagistrateOrderAuto?: boolean | null;
    @CountForQuestionSurvey
    magistrateOrderMode?: string | null;
    magistrateOrderDetailList: MagistrateOrderDetailList[];
    isFiduciary?: boolean;
    fiduciaryFee?: string;
    fiduciaryCost?: string;
}

export class FiduciaryAccountPeriod {
    constructor() {
        this.accountServedFrom = "";
        this.accountServedTo = "";
        this.accountTypes = null;
    }
    accountTypes: string | null;
    accountServedFrom: string | null;
    accountServedTo: string | null;
}

export class NoticeOfHearingOnAccountData {
    constructor() {
        this.noticeOfHearingOnAccountList = [];
        this.noticeOfHearingOnDate = "";
        this.noticeOfHearingOnTime = ""
    }
    noticeOfHearingOnAccountList: string[];
    noticeOfHearingOnDate?: string
    noticeOfHearingOnTime?: string


}

export class ReimbursementForCost {
    constructor() {
        this.fromDate = "";
        this.toDate = "";
        this.amount = "";
        this.disbursementName = "";
    }
    fromDate: string;
    toDate: string;
    amount: string;
    disbursementName?: string;
}

export class MagistrateOrderDetailList {
    constructor() {
        this.isAttorney = null;
        this.isFiduciary = null;
        this.isAdmin = null;
        this.fees = null;
        this.cost = null;
        this.attorneyName = null;
        this.fiduciaryName = null;
    }
    isAttorney: boolean | null;
    isFiduciary: boolean | null;
    isAdmin: boolean | null;
    fees: string | null;
    cost: string | null;
    attorneyName: string | null;
    fiduciaryName: string | null;
}

export class FiduciaryFees {
    constructor() {
        this.name = "";
        this.fromDate = "";
        this.toDate = "";
        this.amount = "";
    }
    name: string;
    fromDate: string;
    toDate: string;
    amount: string;
}

export class BeneficiaryShareDetailList {
    constructor() {
        this.beneficiaryName = "";
        this.sharePercentage = "";
    }
    beneficiaryName: string;
    sharePercentage: string | null;
}
export class AttorneyFees {
    constructor() {
        this.name = "";
        this.fromDate = "";
        this.toDate = "";
        this.amount = "";
    }
    name: string;
    fromDate: string;
    toDate: string;
    amount: string;
}
export class AccountPreviouslyFilled {
    constructor() {
        this.attorneyFee = "";
        this.fiduciaryFee = "";
        this.filledDate = "";
        this.filledTo = "";
        this.filledFrom = "";
    }
    attorneyFee: string;
    fiduciaryFee: string;
    filledDate: string;
    filledTo: string;
    filledFrom: string;
}

export enum AccountType {
    PartialAccount = "Partial Account",
    FinalAccount = "Final Account",
    DistributiveAccount = "Distributive Account",
    FinalAndDistributiveAccount = "Final And Distributive Account",
    SupplementalAccount = "Supplemental Account",
    StatementInLieuOfAccount = "Statement in Lieu of Account"
}

export class NewlyDiscoveredIncome {

    constructor() {
        this.haveAnyAdditionalIncome = false;
        this.haveAnyMoreProperty = false;
        this.haveAnyMoreExpenses = false;
        this.additionalIncomes = [];
        this.moreExpenses = [];
        this.moreProperty = [];
    }
    @CountForQuestionSurvey
    haveAnyAdditionalIncome: boolean;
    @CountForQuestionSurvey
    haveAnyMoreExpenses: boolean;
    haveAnyMoreProperty: boolean;
    additionalIncomes: Income[];
    moreExpenses: Income[];
    moreProperty: NewReportAssets[];
}

export class Income {
    constructor() {
        this.docs = [];
        this.date = '';
        this.amount = '';
        this.sourceOfIncome = '';

    }
    docs: IAttachment[];
    date?: string;
    amount?: string;
    sourceOfIncome?: string;

}



export class NewReportAssets {
    constructor() {
        this.docs = [];
        this.date = '';
        this.amount = '';
        this.sourceOfIncome = '';
        this.propertyName = '';
        this.streetAddress = '';
        this.country = 'US';
        this.city = '';
        this.state = 'OH';
        this.zipCode = '';
        this.description = ''
    }
    docs: IAttachment[];
    date?: string;
    amount?: string;
    sourceOfIncome?: string;
    propertyName?: string;
    streetAddress?: string;
    country?: string;
    city?: string;
    state?: string
    zipCode?: string
    description?: string

}








export class Disbursement {
    constructor() {
        this.isOhioAndFederalTax = false;
        this.isFiduciaryFees = false;
        this.isAttorneyFees = false;
        this.isAdministrationCostAndExpenses = false;
        this.isDeptsAndClaimsAgainstEstate = false;
        this.isPersonalPropertyDisctributed = false;
        this.isRealPropertyTransferred = false;
        this.isOtherDistributedToBeneficiaries = false;
        this.isOtherDisbursement = false;

        this.attorneyFees = [];
        this.fiduciaryFees = [];
        this.costsAndExpenses = [];
        this.debtsAndClaims = [];
        this.ohioFederalEstateTaxes = [];
        this.personalPropertyDistributes = [];
        this.realPropertyTransferreds = [];
        this.otherDisbursements = [];
        this.otherDistributionToBeneficiaries = [];
    }
    @CountForQuestionSurvey
    isOhioAndFederalTax?: boolean;
    @CountForQuestionSurvey
    isFiduciaryFees?: boolean;
    @CountForQuestionSurvey
    isAttorneyFees?: boolean;
    @CountForQuestionSurvey
    isAdministrationCostAndExpenses: boolean;
    @CountForQuestionSurvey
    isDeptsAndClaimsAgainstEstate: boolean;
    @CountForQuestionSurvey
    isPersonalPropertyDisctributed: boolean;
    @CountForQuestionSurvey
    isRealPropertyTransferred: boolean;
    @CountForQuestionSurvey
    isOtherDistributedToBeneficiaries: boolean;
    @CountForQuestionSurvey
    isOtherDisbursement: boolean;

    attorneyFees: AttorneyFees[];
    fiduciaryFees: FiduciaryFees[];
    costsAndExpenses: CostsAndExpenses[];
    debtsAndClaims: DebtsAndClaims[];
    ohioFederalEstateTaxes: OhioFederalEstateTax[];
    personalPropertyDistributes: PersonalPropertyDistributed[];
    realPropertyTransferreds: RealPropertyTransferred[];
    otherDisbursements: OtherDisbursement[];
    otherDistributionToBeneficiaries: DistributionToBeneficiary[]
}

export class CostsAndExpenses {
    constructor() {
        this.amount = "";
        this.date = "";
        this.description = "";
        this.docs = [];
    }
    amount: string;
    date: string;
    description: string
    docs: IAttachment[];
}


export class DebtsAndClaims {
    constructor() {
        this.amount = "";
        this.date = "";
        this.docs = [];
        this.description = "";
    }
    amount: string;
    date: string;
    docs: IAttachment[];
    description: string;
}

export class OhioFederalEstateTax {
    constructor() {
        this.amount = "";
        this.date = "";
        this.description = "";
        this.docs = [];
    }
    amount: string;
    date: string;
    description: string
    docs: IAttachment[];
}

export class PersonalPropertyDistributed {
    constructor() {
        this.amount = "";
        this.date = "";
        this.properties = [];
        this.beneficiaries = [];
        this.docs = [];
        this.description = "";
    }
    amount: string;
    date: string;
    properties: string[];
    beneficiaries: string[];
    description: string;
    docs: IAttachment[];
}


export class RealPropertyTransferred {
    constructor() {
        this.amount = "";
        this.date = "";
        this.properties = [];
        this.beneficiaries = [];
        this.docs = [];
    }
    amount: string;
    date: string;
    properties: string[];
    beneficiaries: string[];
    docs: IAttachment[];
}

export class OtherDisbursement {
    constructor() {
        this.amount = "";
        this.date = "";
        this.recipientName = "";
        this.docs = [];
    }
    amount: string;
    date: string;
    recipientName: string
    docs: IAttachment[];
}

export class DistributionToBeneficiary {
    constructor() {
        this.amount = "";
        this.date = "";
        this.beneficiaries = [];
        this.docs = [];
    }
    beneficiaries: string[];
    amount: string;
    date: string;
    docs: IAttachment[];
}

export class ReceiptData {
    constructor() {
        this.isIncome = false;
        this.isNotSoldPersonalProperty = false;
        this.isNotSoldRealProperty = false;
        this.isOtherReceipt = false;
        this.isSoldPersonalProperty = false;
        this.isSoldRealProperty = false;
        this.soldPersonalProperties = [];
        this.notSoldPersonalProperties = [];
        this.soldRealProperties = [];
        this.notSoldRealProperties = [];
        this.incomeList = [];
        this.receiptData = [];
    }
    receiptData: OtherReceiptData[];
    notSoldPersonalProperties: NotSoldPersonalProperty[];
    soldPersonalProperties: SoldPersonalProperty[];
    soldRealProperties: SoldRealProperty[];
    notSoldRealProperties: NotSoldRealProperty[];
    incomeList: IncomeData[];
    @CountForQuestionSurvey
    isSoldPersonalProperty?: boolean | null;
    @CountForQuestionSurvey
    isNotSoldPersonalProperty?: boolean | null;
    @CountForQuestionSurvey
    isSoldRealProperty?: boolean | null;
    @CountForQuestionSurvey
    isNotSoldRealProperty?: boolean | null;
    @CountForQuestionSurvey
    isIncome: boolean | null;
    @CountForQuestionSurvey
    isOtherReceipt?: boolean | null;
}

export class SoldPersonalProperty {
    constructor() {
        this.propertyDocs = [];
        this.isNewAdded = false;
    }
    property?: string;
    amount?: string;
    soldDate?: string;
    description?: string;
    isNewAdded?: boolean;
    propertyDocs: IAttachment[];
}


export class NotSoldPersonalProperty {
    constructor() {
        this.propertyDocs = [];
        this.isNewAdded = false;
    }
    property?: string;
    amount?: string;
    soldDate?: string;
    description?: string;
    propertyDocs: IAttachment[];
    isNewAdded: boolean;
}


export class SoldRealProperty {
    constructor() {
        this.propertyDocs = [];
        this.isNewAdded = false;
    }
    property?: string;
    amount?: string;
    soldDate?: string;
    description?: string;
    propertyDocs: IAttachment[];
    isNewAdded: boolean;
}

export class NotSoldRealProperty {
    constructor() {
        this.propertyDocs = [];
        this.isNewAdded = false;
    }
    property?: string;
    amount?: string;
    soldDate?: string;
    description?: string;
    propertyDocs: IAttachment[];
    isNewAdded: boolean;
}

export class IncomeData {
    constructor() {
        this.docs = [];
    }
    incomeSource?: string;
    incomeAmount?: string;
    incomeDate?: string;
    docs?: IAttachment[];
}


export class OtherReceiptData {
    constructor() {
        this.docs = [];
    }
    receiptName?: string;
    receiptAmount?: string;
    receiptDate?: string;
    docs?: IAttachment[];
}

export class ISurveyInventoryDecedentAssetsModel {
    vehicalDetails: ISurveryVehicalDetailsModel[];
    realEstates: ISurveyRealEstateDetailsModel[];
    bankDetails: ISurveyBankDetailsModel[];
    uncashedCheckDetails: ISurveyUnCashedDetailsModel[];
    ownBusinessDetails: ISurveyBusinessDetailsModel[];
    investmentDetails: ISurveyInvestmentDetailsModel[];
    lifeInsurancePolicies: ISurveyInsuranceDetailsModel[];
    valuablePersonalProperties: ISurveyValuableDetailsModel[];
    expectedMoneyDetails: ISurveyExpectedDetailsModel[];
    nonRentalIncomes: ISurveyExpectedIncomeDetailsModel[];


    public isNonRentalIncome?: boolean;
    @CountForQuestionSurvey
    public anyPaidVehical?: boolean;
    @CountForQuestionSurvey
    public anyRealEstate?: boolean;
    @CountForQuestionSurvey
    public anyJointBankAccount?: boolean;
    @CountForQuestionSurvey
    public anyUncashedChecks?: boolean;
    @CountForQuestionSurvey
    public anyOwnBusiness?: boolean;
    @CountForQuestionSurvey
    public anyInvestments?: boolean;
    @CountForQuestionSurvey
    public anyLifeInsurancePolicies?: boolean;
    @CountForQuestionSurvey
    public anyValuableProperty?: boolean;
    @CountForQuestionSurvey
    public anyExpectedMoney?: boolean;

    constructor() {
        this.anyPaidVehical = false;
        this.anyRealEstate = false;
        this.anyJointBankAccount = false;
        this.anyUncashedChecks = false;
        this.anyOwnBusiness = false;
        this.anyInvestments = false;
        this.anyLifeInsurancePolicies = false;
        this.anyValuableProperty = false;
        this.anyExpectedMoney = false;
        this.isNonRentalIncome = false;

        this.nonRentalIncomes = new Array(new ISurveyExpectedIncomeDetailsModel())
        this.vehicalDetails = new Array(new ISurveryVehicalDetailsModel());
        this.realEstates = new Array(new ISurveyRealEstateDetailsModel());
        this.bankDetails = new Array(new ISurveyBankDetailsModel());
        this.uncashedCheckDetails = new Array(new ISurveyUnCashedDetailsModel());
        this.ownBusinessDetails = new Array(new ISurveyBusinessDetailsModel());
        this.investmentDetails = new Array(new ISurveyInvestmentDetailsModel());
        this.lifeInsurancePolicies = new Array(new ISurveyInsuranceDetailsModel());
        this.valuablePersonalProperties = new Array(new ISurveyValuableDetailsModel());
        this.expectedMoneyDetails = new Array(new ISurveyExpectedDetailsModel())
    }
}



export class DataDetails {
    constructor() {
        this.tableHeader = [],
            this.tableBody = []
    }
    tableHeader: string[];
    tableBody: any[];
}


export class ISurveryVehicalDetailsNewlyModel {
    type: string;
    year: string;
    make: string;
    model: string;
    imagesArr: any[];
    constructor() {
        this.type = '';
        this.year = '';
        this.make = '';
        this.model = '';
        this.imagesArr = [];
    }
}


export class RealEstateMoel {
    address: string;
    addressType: string;
    constructor() {
        this.address = '';
        this.addressType = '';
    }
}


export class BankDetailsModel {
    bankName?: string;
    accountNo?: string;
    bankBalance?: string;
    constructor() {
        this.bankName = '';
        this.accountNo = '';
        this.bankBalance = '';
    }
}


export class UnCashedDetailsModel {
    payerName?: string;
    amount?: string;
    constructor() {
        this.payerName = '';
        this.amount = '';
    }
}


export class BusinessDetailsModel {
    businessType: string;
    businessName: string;
    coOwners: string[];
    value: string

    constructor() {
        this.businessType = '';
        this.businessName = '';
        this.coOwners = '' || [];
        this.value = ''
    }
}

export class InvestmentDetailsModel {
    investmentName?: string;
    accountNumber?: string;
    currentValue?: string;
    numberOfStocks?: string;
    constructor() {
        this.investmentName = '';
        this.accountNumber = '';
        this.currentValue = '';
        this.numberOfStocks = '';
    }
}

export class InsuranceDetailsModel {
    policyName?: string;
    benefitValue?: string;
    beneficiaryName?: string[];


    constructor() {
        this.policyName = '';
        this.benefitValue = '';
        this.beneficiaryName = '' || [];
    }
}

export class ValuableDetailsModel {
    propertyName?: string;
    propertyValue?: string;
    constructor() {
        this.propertyName = '';
        this.propertyValue = '';
    }
}

export class ExpectedDetailsModel {
    caseName?: string;
    expectedAmount?: string;
    expectedDate?: any;
    constructor() {
        this.caseName = '';
        this.expectedAmount = '';
    }
}

export class SoldTransferUser {

    constructor() {
        this.userName = "";
        this.actualValue = "";
        this.soldValue = "";
        this.streetAddress = "";
        this.city = "";
        this.zipCode = "";
        this.state = "";
        this.county = "";
        this.phoneNumber = "";
    }
    userName: string;
    actualValue: string;
    soldValue: string;
    streetAddress: string;
    city: string;
    state: string;
    zipCode: string;
    county: string;
    phoneNumber: string;
}

export class SurveyExpectedIncomeDetailsModel {
    incomeSource?: string;
    amount?: string;
    frequency?: string;
    constructor() {
        this.incomeSource = '';
        this.amount = '';
        this.frequency = '';
    }
}

export class ISurveyTransferModal {
    isTermAndConditionAccepted: boolean;
    documentKey?: string;
    decedentContactInformation: ISurveyContactInformationModel;
    decedentInformation: ISurveyDecedentInformationModel;
    decedentAssets: ISurveyDecedentAssetsModel;
    decedentHeir: ISurveyDecedentHeirModel;
    openingClientDetails: ISurveyOpeningClientDetail
    documents: IAttachment[];
    isMoreAssets: boolean;
    constructor() {
        this.isTermAndConditionAccepted = false;
        this.documentKey = '';
        this.decedentContactInformation = new ISurveyContactInformationModel();
        this.decedentInformation = new ISurveyDecedentInformationModel();
        this.decedentAssets = new ISurveyDecedentAssetsModel();
        this.decedentHeir = new ISurveyDecedentHeirModel();
        this.openingClientDetails = new ISurveyOpeningClientDetail();
        this.documents = [];
        this.isMoreAssets = false;
    }
}

export class SalePending {
    constructor() {
        this.isDescribedInNoticeOfSale = false;
        this.purchaseValue = "";
        this.purchaserName = "";
        this.soldDateAs92Form = null
        this.soldTimeAs92Form = null
    }
    isDescribedInNoticeOfSale: boolean;
    purchaseValue: string;
    purchaserName: string;
    soldDateAs92Form: string | null;
    soldTimeAs92Form: string | null;
}

export class SoldDistribution {
    constructor() {
        this.price = "";
        this.payment = "";
        this.saleMethod = "";
    }
    price: string;
    payment: string;
    saleMethod: string;
}

export class RealEstateTransfer {
    haveWillAdmittedToProbate: boolean;
    willAdmittedToProbateOn: string | null;
    debtsPaidOrSecured: boolean;
    sufficientAssetsToPayDebts: boolean;
    estateInsolventTransferForSupport: boolean;
    isApplicantAppointedByCourt: boolean;
    applicantAppointedByCourtOn: null;
    executorFailedToFileBeforeDischarge: boolean;
    applicantExecutorInAnotherState: boolean;
    transferSubjectToWrittenContract: boolean;
    noAdministrationOrContemplated: boolean;
    transferPursuantToWill: boolean;
    transferPursuantToStatutes: boolean;
    transferPursuantToSummaryRelease: boolean;
    haveRealPropertyTrasnferred: boolean;
    transferredAmount: string | null;
    haveElectionExercised: boolean;
    haveFiledDisclaimer: boolean;
    isTransferInterestInMentionHouse: boolean;
    interestInMentionHouse: null;
    interestInHouseholdGoods: null;
    interestInFarmLand: null;
    decedentShare: null;
    remainingBalanceOfMonetaryShare: null;

    constructor() {
        this.haveWillAdmittedToProbate = false;
        this.willAdmittedToProbateOn = null;
        this.debtsPaidOrSecured = false;
        this.sufficientAssetsToPayDebts = false;
        this.estateInsolventTransferForSupport = false;
        this.isApplicantAppointedByCourt = false;
        this.applicantAppointedByCourtOn = null;
        this.executorFailedToFileBeforeDischarge = false;
        this.applicantExecutorInAnotherState = false;
        this.transferSubjectToWrittenContract = false;
        this.noAdministrationOrContemplated = false;
        this.transferPursuantToWill = false;
        this.transferPursuantToStatutes = false;
        this.transferPursuantToSummaryRelease = false;
        this.haveRealPropertyTrasnferred = false;
        this.transferredAmount = null;
        this.haveElectionExercised = false;
        this.haveFiledDisclaimer = false;
        this.isTransferInterestInMentionHouse = false;
        this.interestInMentionHouse = null;
        this.interestInHouseholdGoods = null;
        this.interestInFarmLand = null;
        this.decedentShare = null;
        this.remainingBalanceOfMonetaryShare = null;
    }
}

export class ISurveryPropertySaleLocationsModel {
    constructor() {
        this.authorizedPropertySoldDate = "";
        this.authorizedPropertySoldTime = "";
        this.saleCity = "";
        this.saleCounty = "Franklin";
        this.saleState = "OH";
        this.saleStreetAddress = "";
        this.saleZipCode = ""
    }
    authorizedPropertySoldDate: string;
    authorizedPropertySoldTime: string;
    saleCity: string;
    saleCounty: string;
    saleState: string;
    saleStreetAddress: string;
    saleZipCode: string;
}

export class VehicleAssetTransferring {
    constructor() {
        this.entitlement = "";
        this.description = "";
        this.distributee = new Distributee();
    }
    entitlement?: string;
    description?: string;
    distributee: Distributee;
}

export class Distributee {

    constructor() {
        this.firstName = "";
        this.lastName = "";
        this.streetAddress = "";
        this.country = "";
        this.city = "";
        this.state = "";
        this.zipCode = "";
    }
    firstName: string;
    lastName: string;
    streetAddress: string;
    country: string;
    city: string;
    state: string;
    zipCode: string;
}

export class ITransferees {
    city: string;
    county: string;
    name: string;
    percentage: string;
    state: string;
    streetAddress: string;
    zipCode: string;

    constructor() {
        this.city = '';
        this.county = '';
        this.name = '';
        this.percentage = '';
        this.state = '';
        this.streetAddress = '';
        this.zipCode = '';
    }
}
