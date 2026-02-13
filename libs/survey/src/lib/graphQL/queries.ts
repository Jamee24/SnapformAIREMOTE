import { gql } from 'apollo-angular';


export const ALL_OPENING_SURVEY_QUERY = gql`
 query {
  mattersList{
    nodes {
        attorneyId
        tenantId
        id
        iid
      matterId
      isArchive
       matterName
       createdOn
       uploadedOn
       stage
       stageStatus
       dateOfDeath
       judgeId
       county
       caseNumber
      attorneyName
      client{
         firstName
         middleName
         lastName
         emailAddress
         primaryPhoneNumber
          county
         postalOffice
      }
    }
  }
}
`;


export const ALL_OPENING_SURVEY_QUERY_By_Id = `
query GetOpeningSurveyById($id: String!){
     openingSurveyById(id: $id){
         isTermAndConditionAccepted
   decedentAssets{
       anyJointBankAccount
        anyInvestments
         anyJointBankAccount
          anyLifeInsurancePolicies
           anyOwnBusiness
            anyPaidVehical
             anyRealEstate
              anyUncashedChecks
               anyValuableProperty
               additionalBond
               bankDetails {
          accountNo
          bankBalance
          bankName
        }
     }
      decedentContactInformation
      {
          ssNumber
          prefix
         firstName
         lastName
         middleName
          photoIdDocuments{
              docExtension
              docUrl
              name
              typeName
              uploadedOn
            }
 addresses{
     country
   addressType
   city
     isPrimary
      state
       streetAddress1
         streetAddress2
          zipCode
         
          
 }
   company
    dateOfBirth
     emails{
       emailAddress
        isPrimary
         type
     }
 phoneNumbers
 {
   isPrimary
    phoneNumber
     type
 }
      }
       decedentInformation{
           ssnNumber
           decedentAddress{
               streetAddress1
               state
               country
               zipCode
               city
               county
               isPrimary
               addressType
           }
         deathCertificate{
             typeName
             name
             docUrl
             uploadType
             originalName
             uploadedOn
             docExtension
             id
             size
             eTag
             key
         }
          deniedABond
           filedBankruptcy
            lowCreditScore
             
       }
 decedentHeir      {
      anyCustodian
     custodians{
         county
         custodianName
         childrenName
         addressType
            city
             country
              isPrimary
              county
                state
                 streetAddress1
                  streetAddress2
                  zipCode
                  relationship
     }
       
 }  
}
}
`;



export const ALL_JUDGES_QUERY_2 = `
query {
  judgesList{
    nodes {
       name
       iid
    }
  }
}
`;

export const ALL_COURTS_QUERY = `
  query {
    courtsList {
    nodes {
      name
      iid
      isActive
    }
  }
}`;


export const ALL_JUDGES_BY_COURT_QUERY = gql`
  query GetJudges($courtID: ID!) {
    judgesList {
      nodes {
        name
        iid
      }
    }
  }
`;

export const ALL_ATTORNEY_QUERY = gql`
  query {
    attorneyList {
      nodes {
        name
        iid
      }
    }
  }
`;

export const Get_MATTER_BY_ID = gql`
  query GetMatterById($id: String!) {
    mattersById(id: $id) {
      tenantId
      id
      iid
      matterId
      matterName
      createdOn
      uploadedOn
      stage
      stageStatus
      courtName
      dateOfDeath
      status
      isArchive
      courtId
      attorneyId
      caseNumber
      county
      judgeId
      judgeName
      attorneyName
      client {
        firstName
        middleName
        lastName
        emailAddress
        primaryPhoneNumber
        streetAddress
        city
        state
        country
        zipCode
        county
        postalOffice
      }
    }
  }
`;

export const ALL_MATTERS_QUERY_FETCH = `
 query {
  mattersList{
    nodes {
        tenantId
        id
        iid
      matterId
       matterName
       createdOn
       uploadedOn
       stage
       stageStatus
       judgeName
       isArchive
       judgeId
       dateOfDeath
       attorneyName
      client{
         firstName
         middleName
         lastName
         emailAddress
         primaryPhoneNumber
          county
         postalOffice
      }
    }
  }
}
`;

export const FETCH_LOCATIONS = `
  query {
    locationList {
      streetAddress
      city
      state
      zipCode
      siteName
      phoneNumber
      isPrimary
    }  
  }
`;

export const Get_MATTER_BY_ID_FETCH = `
 query GetMatterById($id: String!){
  mattersById(id: $id){
        iid
      matterId
       matterName
       createdOn
       uploadedOn
       stage
       stageStatus
       courtName
       status
       isArchive
       courtId
       attorneyId
        caseNumber
       county
       judgeName
       judgeId
       dateOfDeath
       attorneyName
      client{
         firstName
         middleName
         lastName
         emailAddress
         primaryPhoneNumber
         streetAddress
         city
         state
         country
         zipCode
          county
         postalOffice
      }
         accountingSurvey{
          documentKey
          isTermAndConditionAccepted
        }
         
      inventorySurvey{
      documents{
              typeName
              name
              docUrl
              uploadType
              originalName
              uploadedOn
              docExtension
              id
              size
              eTag
              key
          }
          inventoryClientDetails {
            isCopyOfScheduleOfAssets
            isScheduleOfAnyOtherRealProperty
            isSpouseOfDecedent
            doesTangiblePersonalPropertyInAmountOfManual
            doesTangiblePersonalPropertyInAmountOfAuto
            doesInTangiblePersonalPropertyInAmountOfManual
            doesInTangiblePersonalPropertyInAmountOfAuto
            doesRealEstatePropertyInAmountOfManual
            doesRealEstatePropertyInAmountOfAuto
            doesVehicleTransferedWithSpouse
            transferPersonList
            waiverOfNoticeOfHearing
            isLowestValueVehicle
            hearingOnAssetApplicationTime
            hearingOnAssetApplicationDate
            allowanceAmountForSurvivingSpouse
            allowanceAmountForSurvivingManual
            allowanceAmountForSurvivingAuto
            realEstate
            tangiblePersonalProperty
            inTangiblePersonalProperty
            isFiduciaryAlsoSurvivingSpouse
            powerOfSaleConsentedHereinIsGeneral
            inCertificateOftransferNo
            inCertificateOftransferNoTxt
            additionalBond
            hearingOnApplicationDate
            isMultipleLowestValuedVehical
            schedulerPersonalPropertyList {
              item
              salesMethod
              price
              payment
            }
            assetsItems {
              appraised
              item
              value
            }
            courtOrderLists {
              accountOfTermination
              finalAccountOfTerminationText
              finalAccountOfTermination
              applicationIsDenied
              decedentProvideHeir 
            }
            courtOrderCheck
            automobileValues
            ohioEstateTaxReturn
            willNotBeFilled
            willNotBeFilledTxt
            isSaleBeforeExpirationTime
            isSaleBeforeExpirationTimeTxt
            survivingSpouseConsent
            survivingSpouseConsentTxt
            propertyIsNotPerishable
            propertyIsNotPerishableTxt
            fiduciaryFurtherState
            fiduciaryFurtherStateTxt
            anySpecialAllegation
            fiduciarySignature
            undersignedBeingDecedentSpouse
            scheduleOfPersonalPropertyForSale
            isFiduciaryAuthorizeToSell
            asSetForthInApplication
            hasNotExpiredTime
            hasNotExpiredTimeTxt
            powerOfSaleConsentedHereinIsGeneralTxt
            powerOfSaleConsentedHereinIsLimited
            powerOfSaleConsentedHereinIsLimitedTxt
            hearingOnApplicationTime
            medicaidOnApplicationDate
            fillingOfInventory
          }


     decedentDept{
    anyPersonWhoReimburseFuneral
    wasDeceasedOnMedicaid
    anyUnpaidMortgages
    anyUnpaidPropertyTaxes
    anyUnpaidAutoLoan
    anyUnpaidMedicalBills
    anyUnpaidCreditCardBills
    anyUnpaidUtilityBills
    anyUnpaidPersonalLoan
    anyOwesIRSBackTax
    irsBackTaxes{
        description
        owesIRSBackTaxAmount
    }
    anyOwesUnpaidCourtJudgments
    anyPendingLawsuits
    owesAnyUnpaidChildSupport
    anyOtherDebt
          autoLoans{
             amountOwed
              autoName
               make
                year
          }
           childSupports{
             childName
              estimatedAmount
               personOwed
           }
            creditCardBills{
               balanceOwed
                cardName
            }
             estimatedAmount
              medicalProviders{
                 amount
                  providerName
              }
               otherDebts{
                 amount creditorName
               }
                owesAnyUnpaidChildSupport
                 irsBackTaxes{
        description
        owesIRSBackTaxAmount
    }
                  anyOwesIRSBackTax
                   pendingLawsuits{
                     courtCase
                      courtName
                   }
                     personDetailWhoReimburses{
                       amount
                        name
                     }
                       personalLoans{
                         loanAmount
                          name
                       }
                        unpaidJudgments{
                           courtCase
                            courtName
                            amountOwe
                           judgmentAmountFee
                        }
                         unpaidMortgages{
                             county
                           addressType
                            balanceOwed
                             city
                              country
                               isPrimary
                                state
                                  streetAddress1
                                   streetAddress2
                                    zipCode
                         }
                          unpaidPropertyTaxes{
                              county
                             addressType
                              balanceOwed
                               city
                                country
                                 isPrimary
                                  state
                                   streetAddress1
                                    streetAddress2
                                     zipCode
                          }
                           utilityBills{
                             amountOwed
                              utilityName
                           }
                            wasDeceasedOnMedicaid
     }
     contactInformation{
     
       addresses{
         addressType
          city
           country
            isPrimary
             state
              streetAddress1
               streetAddress2
                zipCode
                county
          postalOffice
       }
        company
         dateOfBirth
          emails{
             emailAddress isPrimary type
          }
           firstName
            lastName
             lastName
              middleName
               phoneNumbers{
                 isPrimary
                  phoneNumber
                   type
               }
                prefix
                
     }
     additionalAsset{
       additionalExpectedMoney
        {
           caseName
            expectedAmount
            expectedDate
        }
  

         anyMoreInvestments
          anyMoreJointBankAccount
           anyMoreLifeInsurancePolicies
            anyMoreOwnBusiness
             anyMorePaidVehical
              anyMoreUncashedChecks
               anyMoreValuableProperty
               anyMoreRealEstate
                additionalInvestments{
                   accountNumber
                    currentValue
                     investmentName
                     numberOfStocks
                     perUnitValue
                     valueAtTheOfDeath
                }
                 additionalLifeInsurances{
                   beneficiaryName
                    benefitValue
                     policyName
                 }
                  additionalRealEstates{
                      appraised
                     addressType
                      city
                       country
                        isPrimary
                         propertyType
                         county
                         parcelNo
          instrumentNo
           isRentalIncomeFromProperty
              frequency
              amount
                         discription
                          state
                           streetAddress1
                            streetAddress2
                             zipCode
                             value
                             
                  }
                   additionalValuableProperties{
                     propertyName
                      propertyValue
                   }
                     additonalBanks{
                       accountNo
                        bankBalance
                         bankName
                     }
                      additonalBusinesses{
                         businessName
                          businessType
                           coOwners
                      }
                       additonalUncashedChecks{
                         amount
                          payerName
                       }
                        anyMoreExpectedMoney
                         
     }
   }


      openingSurvey{
          isTermAndConditionAccepted
          inventorySurveyFillingDate
          documents{
              typeName
              name
              docUrl
              uploadType
              originalName
              uploadedOn
              docExtension
              id
              size
              eTag
              key
          }
          isMoreAssets
          openingClientDetails
          {
                applicationToProbateWill
                applicationToFileWillForRecord
                applicationToAdmitLostWillToProbate
                lastWillAndTestament
                lastWillAndTestamentDate
                lastWillAndTestamentPages
                oneOrMoreCodicils
                oneOrMoreCodicilsDate
                oneOrMoreCodicilsPages
                iWillPresentTheOriginalUnalteredDocuments
                documentsListedAboveAreNowPhysicallyPresent
                decedentsOriginalLastWillIsLost
                waiverDetails {
                      childrenName
                      address
                      city
                      state
                      zipCode
                      relationShip
                  }

                  haveWaivedNoticeOfWill
                  haveNotBeenNotified
                  isReceivedNoticeOfAdmission
                  haveBeenNotified
                  evidenceOfNotification
                  isLowestValueVehicle
                  hearingOnApplicationTime
                  hearingOnApplicationDate
                  hearingOnApplicationAMPM
                
                  
                  willContainsCharitableTrust
                  realProperty
    isRealPropertyAuto
                  totalEstimatedEstate
                  title
          didNotLeaveWill
          willAdmissionDate
          isAttachedSupplementalApplication
          isListIncludePersons
          personalProperty
          personalPropertyAuto
          annualRealPropertyRentals
          subTotal
          applicantOweEstate
          estateOweApplicant
          
          isTrustCompanyDulyQualified
          isEntitledTheEntireNetProceedOfEstate
          
          isWillAdmittedToCourt
          isSupplementalApplicationAttached
          isApplicantOffersAttachedBondTxt
          isBondDispensedByWill
          isBondDispensedByLaw
          
          isPersonEntitledToAdminister
          waiversOfNoticeOfProbateOfWill
          isApplicantCompanyInOhio
          subTotalPersonaltyRentals
          

          doesApplicantOfferAttachedBondInAmountOfManual
          doesApplicantOfferAttachedBondInAmountOfDefault
          doesApplicantOfferAttachedBondInAmountOfAuto

          surety
        }

           decedentAssets{
               anyExpectedMoney
               distributionInKindUserInterview {
         areDebtsPaidOrSecured
         areAssetsSufficientForDebts
         allInterestedPersonsConsented
         allInterestedPersonsNotConsented
         consents
         satisfyAllowanceForSupport
         includeSurvivingSpouse
         includeMinorChildren
         consentBySurvivingSpouse
         specificMonetaryShareDue
         propertyValueDistributedToSpouse
         probateAssetsPreviouslyReceived
         remainingSpecificMonetaryShare
         
         hearingDate
         hearingTime
          }
               vehicalDetails {
            appraised
            assetTransferringStatus
            blueBook
            isDrafted
            bodyType
            color
            condition
            isLowestValuedVehical
            isVehicleTransferredToSpouse
            length
            make
            mileage
            model
            savedFrom
            serialNo
            soldTransferStatus
            titleNo
            type
            year
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
            vehicalAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            
            vehicleAssetTransferring {
                entitlement
              description
              distributee {
                 relationship
                city
                country
                firstName
                lastName
                middleName
                prefix
                state
                streetAddress
                zipCode
              }
            }
          }
isNonRentalIncome
nonRentalIncomes{
    incomeSource
    frequency
    amount
    isDrafted
}
                valuablePersonalProperties{
                     assetTransferringStatus
                      soldTransferStatus
                      isDrafted
                    valuablePersonalTransferring{
                          description
                           distributee{
                              relationship
city
country
firstName
lastName
middleName
prefix
state
streetAddress
zipCode
                           }
                            entitlement

                       }
           propertyName
            propertyValue
            savedFrom
            appraised
        }
          realEstates{
               isRentalIncomeFromProperty
              frequency
              amount
                   appraised
                   isDrafted
           addressType
            city
             country
              isPrimary
              county
               propertyType
               parcelNo
          instrumentNo
               discription
                state
                 streetAddress1
                  streetAddress2
                   zipCode
                   savedFrom
                   value
                   realEstateTransfer {
              haveWillAdmittedToProbate
              willAdmittedToProbateOn
              debtsPaidOrSecured
              sufficientAssetsToPayDebts
              estateInsolventTransferForSupport
              isApplicantAppointedByCourt
              applicantAppointedByCourtOn
              executorFailedToFileBeforeDischarge
              applicantExecutorInAnotherState
              transferSubjectToWrittenContract
              noAdministrationOrContemplated
              transferPursuantToWill
              transferPursuantToStatutes
              transferPursuantToSummaryRelease
              haveRealPropertyTrasnferred
              transferredAmount
              haveElectionExercised
              haveFiledDisclaimer
              isTransferInterestInMentionHouse
              interestInMentionHouse
              interestInHouseholdGoods
              interestInFarmLand
              decedentShare
              remainingBalanceOfMonetaryShare
            }
            transferees {
              city
              county
              name
              percentage
              fraction
              state
              streetAddress
              zipCode
            }
              assetTransferringStatus
              soldTransferStatus
        }

               lifeInsurancePolicies{
           beneficiaryName
            benefitValue
             policyName
             isDrafted
             savedFrom
             lifeInsurancePolicyAssetTransferring{
    entitlement
  description
  distributee {
     relationship
    city
    country
    firstName
    lastName
    middleName
    prefix
    state
    streetAddress
    zipCode
  }
}
            beneficiaryName
            benefitValue
            policyName
            assetTransferringStatus
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
        }

               investmentDetails{
           accountNumber
            currentValue
             investmentName
             isDrafted
             savedFrom
             numberOfStocks
             perUnitValue
                     valueAtTheOfDeath
                     soldTransferStatus
                      assetTransferringStatus
                       investmentAssetTransferring{
    entitlement
  description
  distributee {
     relationship
    city
    country
    firstName
    lastName
    middleName
    prefix
    state
    streetAddress
    zipCode
  }
}

            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            valueAtTheOfDeath
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
        }
       anyJointBankAccount
        anyInvestments
         anyJointBankAccount
          anyLifeInsurancePolicies
          anyExpectedMoney
           anyOwnBusiness
            anyPaidVehical
            additionalBond
             anyRealEstate
              anyUncashedChecks
               anyValuableProperty
                bankDetails {
          accountNo
          bankBalance
          bankName
          isDrafted
          savedFrom

          soldTransferStatus
assetTransferringStatus
bankAssetTransferring {
    entitlement
  description
  distributee {
     relationship
    city
    country
    firstName
    lastName
    middleName
    prefix
    state
    streetAddress
    zipCode
  }
}

            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }

        }
        expectedMoneyDetails{
           expectedAmount
            caseName
            isDrafted
            savedFrom
            expectedDate

         }
         ownBusinessDetails{
           businessName
            businessType
             coOwners
             isDrafted
             savedFrom
             value
             assetTransferringStatus
                      soldTransferStatus
                       ownBusinessAssetTransferring{
                         description
                          distributee{
 relationship
city
country
firstName
lastName
middleName
prefix
state
streetAddress
zipCode
                          }
                           entitlement
                       }
         }
         uncashedCheckDetails{
            amount
            payerName
            savedFrom
            isDrafted
        }
     }
      decedentContactInformation
      {
          ssNumber
          prefix
         firstName
         lastName
         middleName
         photoIdDocuments{
              docExtension
              docUrl
              name
              typeName
              uploadType
              id
            }
 addresses{
     country
   addressType
   city
     isPrimary
      state
       streetAddress1
         streetAddress2
          zipCode
          county
          postalOffice
          
 }
   company
   
    dateOfBirth
     emails{
       emailAddress
        isPrimary
         type
     }
 phoneNumbers
 {
   isPrimary
    phoneNumber
     type
 }
      }
       decedentInformation{
           ssnNumber
           decedentAddress{
               streetAddress1
               state
               country
               zipCode
               city
               county
               isPrimary
               addressType
           }
         deathCertificate{
             typeName
    name
    docUrl
    uploadType
    originalName
    uploadedOn
    docExtension
    id
    size
    eTag
    key
}
          deniedABond
           filedBankruptcy
            lowCreditScore
             
       }
 decedentHeir      {
     anyCustodian
     anyNonFamilyMember
     custodians{
         county
         custodianName
         childrenName
         addressType
            city
             country
              isPrimary
               phoneNumber
                state
                 streetAddress1
                  streetAddress2
                  zipCode
                  relationship
     }
        spouseDetails{
           addressType
            city
             country
              isPrimary
               spouseName
                state
                 streetAddress1
                  streetAddress2
                  zipCode
                  isDeceased
                  dateOfDeath
                  county

        }
     
     childrens{
                isCharitableTrust
                openingSurveyWaiver{
                isWaiverOfNotice
                 isWaiverOfRightToAdminister
                 isWaiverOfNoticeOfProbateWill
                 isDecedentLeaveAWill
                 }

                 inventorySurveyWaiver{
                     isWaiverOfNoticeOfHearing
                 }
                 accountingSurveyWaiver{
                     isPersonalPropertyDistributes
                     isRealPropertyTransferreds
                 }
            addressType
            childrenName
            city
            country
            county
            dateOfBirth
            isFamilyMember
            otherRelationship
            isBenefiaciary
            isChildOfSpouse
            isDeceased
            isMinor
            isPrimary
            parent
            phoneNo
            postalOffice
            relationship
            state
            streetAddress1
            streetAddress2
            zipCode
            } 
     
   anyChildren
       isMarried
 }  

      }
  }
}
`;

export const Get_S3_BUCKET_CONFIGURATION_FETCH = `
 query s3BucketConfigList($environment:String!){
  s3BucketConfigList(environment:$environment){
         bucketName
        environment
         id
          iid
           region
            secretAccessKey
            accessKeyID
}
}
`;

export const Get_ACCOUNTING_DOCUMENTS_FETCH = `
 query accountingSurveyDocuments($id:String!){
  accountingSurveyDocuments(id:$id){
       attachmentList {
      docExtension
      docUrl
      eTag
      id
      key
      name
      originalName
      size
      typeName
      uploadedOn
      uploadType
    }
  }
}
`;

export const Get_ACCOUNTING = `
 query accountingSurvey($id:String!){
  accountSurvey(id:$id)
    {
    disbursements {
      isAdministrationCostAndExpenses
      isAttorneyFees
      isDeptsAndClaimsAgainstEstate
      isFiduciaryFees
      isOhioAndFederalTax
      isOtherDisbursement
      isOtherDistributedToBeneficiaries
      isPersonalPropertyDisctributed
      isRealPropertyTransferred
      attorneyFees {
        amount
        fromDate
        name
        toDate
      }
      costsAndExpenses {
        amount
        date
        description
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      debtsAndClaims {
        amount
        date
        description
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      fiduciaryFees {
        amount
        fromDate
        name
        toDate
      }
      ohioFederalEstateTaxes {
        amount
        date
        description
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      otherDisbursements {
        amount
        date
        recipientName
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      otherDistributionToBeneficiaries {
        amount
        beneficiaries
        date
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      personalPropertyDistributes {
        amount
        beneficiaries
        date
        properties
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      realPropertyTransferreds {
        amount
        beneficiaries
        date
        properties
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
    }
    documentKey
    documents {
      docExtension
      docUrl
      eTag
      id
      key
      name
      originalName
      size
      typeName
      uploadedOn
      uploadType
    }
    isTermAndConditionAccepted
    newlyDiscoveredIncomes {
      haveAnyAdditionalIncome
      haveAnyMoreExpenses
      haveAnyMoreProperty
      additionalIncomes {
        amount
        date
        sourceOfIncome
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      moreExpenses {
        amount
        date
        sourceOfIncome
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      moreProperty {
        amount
        date
        sourceOfIncome
        propertyName
        streetAddress
        country
        city
        state
        zipCode
        description
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
    }
    receipts {
      isIncome
      isNotSoldPersonalProperty
      isNotSoldRealProperty
      isOtherReceipt
      isSoldPersonalProperty
      isSoldRealProperty
      incomeList {
        incomeAmount
        incomeDate
        incomeSource
        isNewAdded
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      notSoldPersonalProperties {
        amount
        description
        isNewAdded
        property
        soldDate
        propertyDocs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      notSoldRealProperties {
        amount
        description
        isNewAdded
        property
        soldDate
        propertyDocs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      receiptData {
        isNewAdded
        receiptAmount
        receiptDate
        receiptName
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
     
      soldPersonalProperties {
        amount
        description
        isNewAdded
        property
        soldDate
        propertyDocs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      soldRealProperties {
        amount
        description
        isNewAdded
        property
        soldDate
        propertyDocs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
    }
    userInterview {
        fiduciaryAccountPeriods{
            accountTypes
            accountServedFrom
            accountServedTo
        }
      noticeOfHearingOnAccountData
      {
      noticeOfHearingOnAccountList
      noticeOfHearingOnDate
      noticeOfHearingOnTime
      }
      anyBeneficiaryNameWhoseUnkonwAddress
      anyReimbursementForCost
      beginingBalance
      beneficiaryListOfSpecificBequest
      beneficiaryListOfSpecificBequestPerson
      beneficiaryNameWhoseUnkonwAddress
      fiduciaryHasReviewedTheDocketOfCase
      hasBeginingBalance
      isRemainingBalanceInFiduciaryHandAuto
      hasReviewAllClaimByTrustee
      haveCertificateOfTerminationAttorneyFee
      haveCertificateOfTerminationFiduciaryFee
      isAccountProviouslyFilled
      paidToCounselOfRecordAmountForAttorney
      paidToCounselOfRecordAmountForFiduciary
      paidToCounselOfRecordForAttorney
      paidToCounselOfRecordForFiduciary
      remainingBalanceInFiduciaryHand
      waivedByCounselOfRecordForAttorney
      waivedByCounselOfRecordForFiduciary
      waiverPersonList
      haveCertificateOfTerminationAttorneyFee 
      waivedByCounselOfRecordForAttorney 
      paidToCounselOfRecordForAttorney 
      paidToCounselOfRecordAmountForAttorney
      paidToCounselOfRecordForFiduciary 

      extendEstateAdministrationSixMonth
      extendEstateAdministrationSixMonthText

      noticeToExtendAdministrationBeyondSixMonths
      commencedProceedingContesting
      filedElectionAgainstWill
      executorIsParty
      estateIsInsolvent
      noneOfTheAbove
      thatNoPersonalProperty
      thatIhaveAssets
      reasonForEstateStillPending
      isAttorney
      isGuradian
      isTrustee
      isFiduciary
      fiduciaryFee
      fiduciaryCost
      accountPreviouslyFilleds {
        attorneyFee
        fiduciaryFee
        filledDate
        filledFrom
        filledTo
      }
      isBeneficiaryShare
      isFeesApplicationDetail
      beneficiaryShareDetailList {
        beneficiaryName
        sharePercentage
      }
      feesApplicationDetailList {
        cost
        fees
        isAttorney
        isFiduciary
        isGuardian
        isTrustee
      }
      isMagistrateOrderManual
      isMagistrateOrderAuto
      magistrateOrderDetailList {
        isAttorney
        isFiduciary
        isAdmin
        fees
        cost
        attorneyName
        fiduciaryName
      }
      reimbursementForCosts {
        amount
        fromDate
        toDate
        disbursementName
      }
       noticeOfHearingOnAccountData
        {
        noticeOfHearingOnAccountList
        noticeOfHearingOnDate
        noticeOfHearingOnTime
        }
      legateesDeviseesHeirs
    }
    
  }
}
`;

export const GET_OPENING_SURVEY = `
query GetMatterById($id: String!){
  mattersById(id: $id){
    inventorySurvey{
      inventoryClientDetails{
          doesApplicantOfferAttachedBondInAmountOfAuto
          doesApplicantOfferAttachedBondInAmountOfDefault
          doesApplicantOfferAttachedBondInAmountOfManual
          applicantOffersAttachedBondList{
            amount
            bondDate
          }
        }
      }
      openingSurvey {
        decedentAssets {
          additionalBond
          additionalBondList{
            amount
            bondDate
          }
          anyExpectedMoney
          anyInvestments
          anyJointBankAccount
          anyLifeInsurancePolicies
          anyOwnBusiness
          anyPaidVehical
          anyRealEstate
          anyUncashedChecks
          anyValuableProperty
          vehicalUserInterview {
            anySpecialAllegation
            beforeExpirationSale
            beneficiaries
            propertyNotPerishable
            specialAllegationText
            spouseConsentToSale
            spouseDoesNotConsentToSale
          }
          distributionInKindUserInterview {
         areDebtsPaidOrSecured
         areAssetsSufficientForDebts
         allInterestedPersonsConsented
         allInterestedPersonsNotConsented
         consents
         satisfyAllowanceForSupport
         includeSurvivingSpouse
         includeMinorChildren
         consentBySurvivingSpouse
         specificMonetaryShareDue
         propertyValueDistributedToSpouse
         probateAssetsPreviouslyReceived
         remainingSpecificMonetaryShare
         noticeOfHearingPersons{
              name
              streetAddress
              city
              state
              zip
              relationship
         }
         hearingDate
         hearingTime
          }

          propertySaleLocations {
            authorizedPropertySoldDate
            authorizedPropertySoldTime
            saleStreetAddress
            saleCity
            saleCounty
            saleState
            saleZipCode
          }
          vehicalDetails {
            appraised
            assetTransferringStatus
            blueBook
            isDrafted
            bodyType
            color
            condition
            isLowestValuedVehical
            isVehicleTransferredToSpouse
            length
            make
            mileage
            model
            savedFrom
            serialNo
            soldTransferStatus
            titleNo
            type
            year
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
            vehicalAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            
            vehicleAssetTransferring {
                entitlement
              description
              distributee {
                 relationship
                city
                country
                firstName
                lastName
                middleName
                prefix
                state
                streetAddress
                zipCode
              }
            }
            isAssetFiled
            filedDate
          }
          bankDetails {
            accountNo
            bankBalance
            bankName
            isDrafted
            isAssetFiled
            filedDate
            assetTransferringStatus
            savedFrom
            bankAssetTransferring {
                entitlement
              description
              distributee {
                relationship
                city
                country
                firstName
                lastName
                middleName
                prefix
                state
                streetAddress
                zipCode
              }
            }
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          expectedMoneyDetails {
            caseName
            expectedAmount
            expectedDate
            isDrafted
            isAssetFiled
            filedDate
            assetTransferringStatus
            savedFrom
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          investmentDetails {
            accountNumber
            currentValue
            investmentName
            isDrafted
            isAssetFiled
            filedDate
            assetTransferringStatus
            numberOfStocks
            perUnitValue
            investmentAssetTransferring{
              entitlement
            description
            distributee {
              relationship
              city
              country
              firstName
              lastName
              middleName
              prefix
              state
              streetAddress
              zipCode
            }
          }

            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            valueAtTheOfDeath
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          isNonRentalIncome
          lifeInsurancePolicies {
            beneficiaryName
            benefitValue
            policyName
            isDrafted
            isAssetFiled
            filedDate
            assetTransferringStatus
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          nonRentalIncomes {
            amount
            frequency
            isDrafted
            incomeSource
            assetTransferringStatus
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          ownBusinessDetails {
            businessName
            businessType
            isDrafted
            isAssetFiled
            filedDate
            coOwners
            assetTransferringStatus
                      soldTransferStatus
                       ownBusinessAssetTransferring{
                         description
                          distributee{
                            relationship
                            city
                            country
                            firstName
                            lastName
                            middleName
                            prefix
                            state
                            streetAddress
                            zipCode
                          }
                           entitlement
                       }
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            value
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          realEstates {
              isRentalIncomeFromProperty
              frequency
              amount
              realAssetAttachments {
  docExtension
  docUrl
  eTag
  id
  key
  name
  originalName
  size
  typeName
  uploadedOn
  uploadType
}
            addressType
            appraised
            isDrafted
            isAssetFiled
            filedDate
            city
            country
            county
            discription
            instrumentNo
             isRentalIncomeFromProperty
              frequency
              amount
            isPrimary
            parcelNo
            postalOffice
            propertyType
            savedFrom
            assetTransferringStatus
            transferNo
            realEstateTransfer {
              haveWillAdmittedToProbate
              willAdmittedToProbateOn
              debtsPaidOrSecured
              sufficientAssetsToPayDebts
              estateInsolventTransferForSupport
              isApplicantAppointedByCourt
              applicantAppointedByCourtOn
              executorFailedToFileBeforeDischarge
              applicantExecutorInAnotherState
              transferSubjectToWrittenContract
              noAdministrationOrContemplated
              transferPursuantToWill
              transferPursuantToStatutes
              transferPursuantToSummaryRelease
              haveRealPropertyTrasnferred
              transferredAmount
              haveElectionExercised
              haveFiledDisclaimer
              isTransferInterestInMentionHouse
              interestInMentionHouse
              interestInHouseholdGoods
              interestInFarmLand
              decedentShare
              remainingBalanceOfMonetaryShare
            }
            transferees {
              city
              county
              name
              percentage
              fraction
              state
              streetAddress
              zipCode
            }
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferStatus
            state
            streetAddress1
            streetAddress2
            value
            zipCode
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          uncashedCheckDetails {
            amount
            payerName
            isDrafted
            isAssetFiled
            filedDate
            assetTransferringStatus
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          valuablePersonalProperties {
            appraised
            isDrafted
            isAssetFiled
            filedDate
            propertyName
            propertyValue
             assetTransferringStatus
                      soldTransferStatus
                       valuablePersonalTransferring{
                          description
                           distributee{
                              relationship
city
country
firstName
lastName
middleName
prefix
state
streetAddress
zipCode
                           }
                            entitlement

                       }

            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
        }
        decedentContactInformation {
          company
          dateOfBirth
          firstName
          lastName
          middleName
          prefix
          ssNumber
           photoIdDocuments{
              docExtension
              docUrl
              name
              typeName
              uploadedOn
            }
          addresses {
            addressType
            city
            country
            county
            isPrimary
            postalOffice
            state
            streetAddress1
            streetAddress2
            zipCode
          }
           
          emails {
            emailAddress
            isPrimary
            type
          }
          phoneNumbers {
            isPrimary
            phoneNumber
            type
          }
        }
        decedentHeir {
          anyChildren
          anyNonFamilyMember
          anyCustodian
          isMarried
          custodians {
            addressType
            childrenName
            city
            country
            county
            custodianName
            isPrimary
            phoneNumber
            postalOffice
            relationship
            state
            streetAddress1
            streetAddress2
            zipCode
          }
          childrens {
              openingSurveyWaiver
            {
                isWaiverOfNotice
                 isWaiverOfRightToAdminister
                 isWaiverOfNoticeOfProbateWill
                 isDecedentLeaveAWill
                 }
                 inventorySurveyWaiver{
                     isWaiverOfNoticeOfHearing
                 }
                 accountingSurveyWaiver{
                     isPersonalPropertyDistributes
                     isRealPropertyTransferreds
                 }
              isCharitableTrust
            addressType
            childrenName
            city
            country
            county
            dateOfBirth
            isFamilyMember
            otherRelationship
            isBenefiaciary
            isChildOfSpouse
            isDeceased
            isMinor
            isPrimary
            parent
            phoneNo
            postalOffice
            relationship
            state
            streetAddress1
            streetAddress2
            zipCode
          }
          spouseDetails {
            addressType
            city
            country
            county
            dateOfDeath
            isDeceased
            isPrimary
            postalOffice
            spouseName
            state
            streetAddress1
            streetAddress2
            zipCode
          }
        }
        decedentInformation {
          county
          deniedABond
          filedBankruptcy
          lowCreditScore
          ssnNumber
          deathCertificate {
            docExtension
            docUrl
            eTag
            id
            key
            name
            originalName
            size
            typeName
            uploadedOn
            uploadType
          }
          decedentAddress {
            addressType
            city
            country
            county
            isPrimary
            postalOffice
            state
            streetAddress1
            streetAddress2
            zipCode
          }
        }
        documentKey
        documents {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
        isMoreAssets
        isTermAndConditionAccepted
        inventorySurveyFillingDate
        openingClientDetails {
          applicationToProbateWill
          applicationToFileWillForRecord
          applicationToAdmitLostWillToProbate
          applicantOffersAttachedBondList{
            amount
            bondDate
          }
          lastWillAndTestament
          lastWillAndTestamentDate
          lastWillAndTestamentPages
          oneOrMoreCodicils
          oneOrMoreCodicilsDate
          oneOrMoreCodicilsPages
          iWillPresentTheOriginalUnalteredDocuments
          documentsListedAboveAreNowPhysicallyPresent
          decedentsOriginalLastWillIsLost
          annualRealPropertyRentals
          applicantOweEstate
          didNotLeaveWill
          doesApplicantOfferAttachedBondInAmountOfAuto
          doesApplicantOfferAttachedBondInAmountOfDefault
          doesApplicantOfferAttachedBondInAmountOfManual
          estateOweApplicant
          evidenceOfNotification
          hasWillAdmittedToProbate
          haveBeenNotified
          haveNotBeenNotified
          isReceivedNoticeOfAdmission
          haveWaivedNoticeOfWill
          hearingOnApplicationAMPM
          hearingOnApplicationDate
          hearingOnApplicationTime
          isApplicantCompanyInOhio
          isApplicantOffersAttachedBondTxt
          isAttachedSupplementalApplication
          isBondDispensedByLaw
          isBondDispensedByWill
          isEntitledTheEntireNetProceedOfEstate
          isListIncludePersons
          isLowestValueVehicle
          isPersonEntitledToAdminister
          isSupplementalApplicationAttached
          isTrustCompanyDulyQualified
          isWillAdmittedToCourt
          personalProperty
      personalPropertyAuto
          realProperty
          isRealPropertyAuto
          subTotal
          subTotalPersonaltyRentals
          surety
          title
          totalEstimatedEstate
          waiversOfNoticeOfProbateOfWill
          willContainsCharitableTrust
          waiverDetails {
            address
            childrenName
            city
            county
            state
            zipCode
            relationShip
          }
          willAdmissionDate
        }
      }
}
}

        `;

export const GUARDIANSHIP_OPENING_SURVEY_BY_ID = `
  query($id: String!) {
    guardianOpeningSurveyById(id: $id) {
      isTermAndConditionAccepted
      guardianshipContact {
        contactInfo {
          prefix
          firstName
          middleName
          lastName
          dateOfBirth
          company
          relationship
        }
        emails {
          emailAddress
          isPrimary
          type
        }
        guardianshipAddresses {
          city
          from
          isPrimary
          state
          streetAddress
          to
          zipCode
        }
        phoneNumbers {
          type
          isPrimary
          phoneNumber
        }
        movedDateAtCurrentAddress
        otherAddresses
        otherGuardianshipAddresses {
          streetAddress
          city
          state
          zipCode
          from
          to
        }
        ssNumber
        isMarried
        spouseDetails {
          spouseName
          marriedDate
          sameAddressAsMatter
          streetAddress1
          state
          city
          zipCode
        }
        isCurrentlyEmployed
        employerDetail {
          employerName
          from
          to
          occupation
        }
        isEmploymentLastFiveYear
        employerDetailLastFiveYear {
          employerName
          occupation
          from
          to
        }
        isBankDetailAvailable
        bankInfo {
          accountNumber
          accountType
        }
        isPotentialWard
        potentialWardDescription
        isFiledBankruptcy
        bankruptcyDescription
        isGarnished
        garnishmentDescription
        isReceivership
        receivershipDescription
        isConvictedOfFelony
        convictedDescription
        anyIncompotentPending
        incompotentPendingDescription
      }
      debtOfWardModel {
        debtOfWards {
          debtAmount
          debtDescription
          debtType
          debtAttachments {
            key
            originalName
            name
            docExtension
            docUrl
            uploadType
            eTag
            size
            uploadedOn
            typeName
            id
          }
        }
      }
      guardianDocument {
        expertEvalutiondDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        birthCertificateDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        legalNominatingDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        vehicalTitleDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        billCopyDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        businessAgreementDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        personalAppraisalDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        insurancePolicyDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        courtJudgementDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        bankStatementDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        retirementAccountDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
        investmentAccountDoc {
          key
          originalName
          name
          docExtension
          docUrl
          uploadType
          eTag
          size
          uploadedOn
          typeName
          id
        }
      }
      wardInformation {
        appointmentType
        incompetencyDescription
        isCurrentAddress
        currentAddresses {
          name
          streetAddress
          city
          state
          zipCode
          from
          to
        }
        isFormerAddress
        formerAddresses {
          name
          streetAddress
          city
          state
          zipCode
          from
          to
        }
        isDivorced
        court
        isDivorcePending
        timePeriodType
        from
        to
        isChargedOrConvicted
        chargesOrConvictions {
          chargeOrConviction
          streetAddress
          city
          state
          zipCode
          date
          from
          to
        }
        hasMilitaryService
        militaryService {
          militaryId
          branchOfService
          startDate
          endDate
        }
        medicationsDescription
        assistanceDetails
        hasRepresentativePayee
        representativePayees
        hasNominatedGuardian
        nominatedBeneficiary
        isDocumentAttached
        isPermanentAddressAcknowledged
        limitedPowersDescription
      }
      nextOfKin {
        isMarried
        spouseDetails {
          spouseName
          streetAddress
          city
          state
          zipCode
          isDeceased
        }
        hasChildren
        childrenDetails {
          childName
          streetAddress
          city
          state
          zipCode
          relationship
          isMinor
          isServiceWaived
        }
        areParentsAlive
        parentsDetails {
          childName
          streetAddress
          city
          state
          zipCode
          relationship
        }
        areCloseRelativesAlive
        closeRelativesDetails {
          childName
          streetAddress
          city
          state
          zipCode
          isDeceased
          isServiceWaived
          isMinor
        }
        hasOtherFamilyMembers
        otherFamilyMembers {
          childName
          streetAddress
          city
          state
          zipCode
          isDeceased
          isServiceWaived
          isMinor
        }
      }
      guardianUInterview {
        isMotionToExpediteHearing
        expediteHearingDate
        expediteHearingTime
        expediteHearingDescription
        anyWaiverOfNoticeAndConsentPerson
        consentPersons
        noticePersons
        isNominatedPersonListedOn150
      }
    }
  }
`;

export const GET_GUARD_MATTER_BY_ID = `
  query($id: String!) {
    guardianshipById(id: $id) {
      guardianshipType
      accountingSurveyFillingDate
      guardianshipId
      id
      iid
      inventorySurveyFillingDate
      isArchive
      judgeId
      judgeName
      key
      matterName
      
      openingSurveyFillingDate
      attorneyName
      attorneyId
      stage
      stageStatus
      status
      tenantId
      typeName
      uploadedOn
      caseNumber
      client {
        city
        title
        zipCode
        country
        emailAddress
        firstName
        lastName
        middleName
        primaryPhoneNumber
        state
        streetAddress
        suffix
        county
      }
      postOffice
      county
      courtId
      courtName
      createdOn
      dateOfBirth
      dateOfDeath
      isEmergency
      isInterim
      isLimited
      wardAddress {
        firstName
        lastName
        middleName
        primaryPhoneNumber
        emailAddress
        streetAddress
        city
        state
        country
        zipCode
        county
      }
     }
  }
`;

export const Get_SURVEY_LINK_BY_ID_FETCH = `
  query GetSurveyLinkById($id: String!) {
    surveyLinkById(id: $id) {
      surveyType
      isExpired
      matterId
      tenantId
    }
  }
`;

export const Get_TENANT_DETAILS_BY_ID_FETCH = `
  query GetTenantDetailsById($tenantId: String!) {
    tenantDetailsById(tenantId: $tenantId) {
      tenantName
      phoneNumber
    }
  }
`;