import { Injectable } from "@angular/core";
import { AccountingSurveyWaiver, DistributionToBeneficiary, ISurveyRealEstateDetailsModel, ISurveySpouseChildernModel, InventorySurveyWaiver, OpeningSurveyWaiver, WaiverOfNoticeDetail } from "../model/api.interface";
import { dropDownList } from "../survey-client-details/survey-client-details.component";

@Injectable({
    providedIn: 'root'
})
export class GenericService {

    constructor() { }
    // Generic method to handle API responses



    childrenAlive(children: ISurveySpouseChildernModel[]): ISurveySpouseChildernModel[] {
        return children.filter(child => child.isDeceased === false);
    };

    childrenAliveString(children: (string | undefined | null)[], childrenList: ISurveySpouseChildernModel[] | null): string[] {
        if (childrenList) {



            const childrenListNames = new Set(
                childrenList
                    .filter(x => x.childrenName != null)
                    .map(x => x.childrenName)
            );

            const childrenNotInList = children.filter(
                (c): c is string =>
                    typeof c === 'string' && !childrenListNames.has(c.trimStart())
            );


            const childrenPresentInList = childrenList
                .filter(x =>
                    x.childrenName != null &&
                    children.includes(x.childrenName) &&
                    x.isDeceased !== true
                )
                .map(x => x.childrenName as string);

            return [...childrenPresentInList, ...childrenNotInList];
        }
        // Filter out undefined and null
        return children.filter((c): c is string => typeof c === 'string');
    }



    childrenAliveStringForWaiver(
        children: WaiverOfNoticeDetail[],
        childrenList: ISurveySpouseChildernModel[] | null
    ): WaiverOfNoticeDetail[] {
        if (childrenList) {


            // Get names of alive children from childrenList
            const aliveNames = childrenList
                .filter(x => x.childrenName != null && !x.isDeceased)
                .map(x => x.childrenName);
            const present = children.filter(w => aliveNames.includes(w.childrenName));
            const childrenListNames = new Set(childrenList.map(x => x.childrenName));
            const notPresent = children.filter(w => !childrenListNames.has(w.childrenName));


            // Return WaiverOfNoticeDetail objects whose childrenName is in aliveNames
            return [...present, ...notPresent];
        }
        return [];
    }


    isChildrenAliveStringForWaiverPresent(
        children: WaiverOfNoticeDetail[],
        childrenList: ISurveySpouseChildernModel[] | null
    ): boolean {
        // Check if childrenList is not null and has at least one child
        if (childrenList && childrenList.length > 0) {
            // Get names of alive children from childrenList
            const aliveNames = childrenList
                .filter(x => x.childrenName != null && x.isDeceased === false)
                .map(x => x.childrenName);

            // Check if there is at least one WaiverOfNoticeDetail for an alive child
            return children.some(w => aliveNames.includes(w.childrenName));
        }
        return false;
    }


    isChildrenAliveStringPresent(
        children: (string | undefined | null)[],
        childrenList: ISurveySpouseChildernModel[] | null
    ): boolean {
        if (childrenList && childrenList.length > 0) {
            return childrenList.some(
                x =>
                    x.childrenName != null &&
                    children.includes(x.childrenName) &&
                    x.isDeceased === false
            );
        }
        return false;
    }


    getChildrenListFromWaiverList(
        waiverList: string[],
        childrenList: ISurveySpouseChildernModel[]
    ): ISurveySpouseChildernModel[] {
        return childrenList.filter(child =>
            child.childrenName != null && waiverList.includes(child.childrenName)
        );
    }

    getChildrenListForAccountingFromWaiverList(
        waiverList: any[],
        childrenList: ISurveySpouseChildernModel[]
    ): ISurveySpouseChildernModel[] {
        // Create a set of beneficiary names for fast lookup
        const beneficiaryNames = new Set(
            waiverList?.flatMap(b => b.beneficiaries)
                .filter(name => !!name)
        );


        // Filter childrenList by matching childrenName with beneficiaryName
        return childrenList.filter(child =>
            child.childrenName != null && beneficiaryNames.has(child.childrenName)
        );
    }


    getChildrenListFromWaiverList2(
        waiverList: WaiverOfNoticeDetail[],
        childrenList: ISurveySpouseChildernModel[]
    ): ISurveySpouseChildernModel[] {
        // Create a set of composite keys for fast lookup
        const waiverKeys = new Set(
            waiverList
                .filter(w => w.childrenName && w.relationShip)
                .map(w => `${w.childrenName}|${w.relationShip}`)
        );
        // Filter childrenList by matching both childrenName and relationship
        return childrenList.filter(child =>
            child.childrenName &&
            child.relationship &&
            waiverKeys.has(`${child.childrenName}|${child.relationship}`)
        );
    }



    settingBooleanValueForWaiverList(
        propertyName: string,
        childrenList: ISurveySpouseChildernModel[]
    ): ISurveySpouseChildernModel[] {
        childrenList.forEach(child => {
            // Check if openingSurveyWaiver exists and has the property

            if (child.openingSurveyWaiver == null) {
                child.openingSurveyWaiver = new OpeningSurveyWaiver()
            }
            if (
                child.openingSurveyWaiver &&
                child.openingSurveyWaiver.hasOwnProperty(propertyName)
            ) {
                // Set the property on the child object to the value from openingSurveyWaiver
                (child.openingSurveyWaiver as any)[propertyName] = (child.openingSurveyWaiver as any)[propertyName] = true;
            }
        });
        return childrenList;
    }


    settingBooleanValueForWaiverListToFalse(
        propertyName: string,
        childrenList: ISurveySpouseChildernModel[]
    ): ISurveySpouseChildernModel[] {
        childrenList.forEach(child => {
            // Check if openingSurveyWaiver exists and has the property

            if (child.openingSurveyWaiver == null) {
                child.openingSurveyWaiver = new OpeningSurveyWaiver()
            }
            if (
                child.openingSurveyWaiver &&
                child.openingSurveyWaiver.hasOwnProperty(propertyName)
            ) {
                // Set the property on the child object to the value from openingSurveyWaiver
                (child.openingSurveyWaiver as any)[propertyName] = (child.openingSurveyWaiver as any)[propertyName] = false;
            }
        });
        return childrenList;
    }
    settingAllValueToFalse(
        childrenList: ISurveySpouseChildernModel[],
    ): ISurveySpouseChildernModel[] {
        childrenList.forEach(child => {
            if (child.openingSurveyWaiver == null) {
                if (!child.openingSurveyWaiver) {
                    child.openingSurveyWaiver = new OpeningSurveyWaiver();
                }
                Object.keys(child.openingSurveyWaiver).forEach(key => {
                    if (typeof (child.openingSurveyWaiver as any)[key] === 'boolean') {
                        (child.openingSurveyWaiver as any)[key] = false;
                    }
                });
            }
        });
        return childrenList;
    }

    removingDataWhichAreFromHeir(
        listDetails: WaiverOfNoticeDetail[],
        childrenList: ISurveySpouseChildernModel[]
    ): WaiverOfNoticeDetail[] {
        // Create a set of children names for fast lookup
        const childrenNames = new Set(childrenList.map(child => child.childrenName));
        // Filter out items from listDetails that are present in childrenList
        return listDetails.filter(item => !childrenNames.has(item.childrenName));
    }


    removingDataForAdministerWhichAreFromHeir(
        listDetails: string[],
        childrenList: ISurveySpouseChildernModel[]
    ): string[] {
        // Create a set of children names for fast lookup
        const childrenNames = new Set(childrenList.map(child => child.childrenName));
        // Filter out items from listDetails that are present in childrenList
        return listDetails.filter(item => !childrenNames.has(item));
    }


    getHeirOfKinWaiverDetails(
        listDetail: dropDownList,
        childrenList: ISurveySpouseChildernModel[]
    ): typeof childrenList {
        return childrenList.filter(item => item.childrenName == (listDetail.property) && item.relationship == listDetail.relationShip);
    }


    setRelationshipFromChildrenList(
        waiverList: WaiverOfNoticeDetail[],
        childrenList: ISurveySpouseChildernModel[]
    ): WaiverOfNoticeDetail[] {
        // Create a map for quick lookup
        const relationshipMap = new Map(
            childrenList
                .filter(child => child.childrenName)
                .map(child => [child.childrenName, child.relationship])
        );

        waiverList.forEach(waiver => {
            if (waiver.childrenName && relationshipMap.has(waiver.childrenName)) {
                waiver.relationShip = relationshipMap.get(waiver.childrenName);
            }
        });

        return waiverList;
    }


    getTotalAnnualRentalIncome(realEstateList: ISurveyRealEstateDetailsModel[]): number {
        if (!Array.isArray(realEstateList)) return 0;

        const frequencyMap: { [key: string]: number } = {
            'Monthly': 12,
            'Quarterly': 4,
            'Bi-Yearly': 2,
            'Yearly': 1
        };

        return realEstateList
            .filter(x => x.isRentalIncomeFromProperty == true && x.savedFrom == 'OpeningSurvey')
            .reduce((total, item) => {
                const freq = item.frequency;
                const amount = Number(item.amount) || 0;
                let multiplier = 0;
                if (freq != null && freq !== undefined && frequencyMap.hasOwnProperty(freq)) {
                    multiplier = frequencyMap[freq];
                }
                return total + (amount * multiplier);
            }, 0);
    }

    createModelForWaiver(childrenList: ISurveySpouseChildernModel[]): WaiverOfNoticeDetail[] {
        const waiversNoticeList: WaiverOfNoticeDetail[] = [];
        const seenNames = new Set<string>();

        childrenList.forEach((val) => {
            if (val.childrenName && !seenNames.has(val.childrenName)) {
                const waiver = new WaiverOfNoticeDetail();
                waiver.childrenName = val.childrenName;
                waiver.address = val.streetAddress1;
                waiver.zipCode = val.zipCode;
                waiver.city = val.city;
                waiver.state = val.state;
                waiver.relationShip = val.relationship;
                // Map other properties as needed

                waiversNoticeList.push(waiver);
                seenNames.add(val.childrenName);
            }
        });

        return waiversNoticeList;
    }


    getChildrenWithAnyWaiverValueTrue(
        childrenList: ISurveySpouseChildernModel[],
        propertyName: string
    ): ISurveySpouseChildernModel[] {
        return childrenList.filter(child =>
            child.openingSurveyWaiver &&
            typeof (child.openingSurveyWaiver as any)[propertyName] === 'boolean' && child.isDeceased != true &&
            (child.openingSurveyWaiver as any)[propertyName] === true
        );
    }


    getChildNameFromList(
        childrenList: ISurveySpouseChildernModel[]
    ): string[] {
        return childrenList
            .map(child => child.childrenName)
            .filter((name): name is string => !!name);
    }


    addingUniqueValuesinList(
        sourceList: string[],
        destinationList: string[]
    ): string[] {
        const destinationSet = new Set(destinationList);
        sourceList.forEach(item => {
            if (!destinationSet.has(item)) {
                destinationList.push(item);
                destinationSet.add(item);
            }
        });
        return destinationList;
    }

    getChildrenFromChildreList(
        childrenList: ISurveySpouseChildernModel[],
        childrenName: string
    ): ISurveySpouseChildernModel[] {
        return childrenList.filter(child => child.childrenName === childrenName);
    }




    getFileredWaiverData(
        childrenList: WaiverOfNoticeDetail[],
    ): WaiverOfNoticeDetail[] {
        return childrenList.filter(child =>
            child?.relationShip == null || child?.relationShip == "");
    }

    getWaiverListNotInChildrenList(
        waiverList: string[],
        childrenList: ISurveySpouseChildernModel[]
    ): string[] {
        const childrenNames = new Set(childrenList.map(child => child.childrenName));
        return waiverList.filter(waiver => !childrenNames.has(waiver));
    }

    setOpeningSurveyWaiverNullForDeceased(
        childrenList: ISurveySpouseChildernModel[]
    ): ISurveySpouseChildernModel[] {
        childrenList.forEach(child => {
            if (child.isDeceased === true) {
                child.openingSurveyWaiver = new OpeningSurveyWaiver();
            }
        });
        return childrenList;
    }


    settingBooleanValueForWaiverListGeneric(
        waiverProperty: 'openingSurveyWaiver' | 'inventorySurveyWaiver' | 'accountingSurveyWaiver',
        propertyName: string,
        childrenList: ISurveySpouseChildernModel[]
    ): ISurveySpouseChildernModel[] {
        (childrenList.forEach(child => {
            if (!child[waiverProperty]) {
                switch (waiverProperty) {
                    case 'openingSurveyWaiver':
                        child[waiverProperty] = new OpeningSurveyWaiver();
                        break;
                    case 'inventorySurveyWaiver':
                        child[waiverProperty] = new InventorySurveyWaiver();
                        break;
                    case 'accountingSurveyWaiver':
                        child[waiverProperty] = new AccountingSurveyWaiver();
                        break;
                }
            }
            // Always set the property, even if it doesn't exist yet
            (child[waiverProperty] as any)[propertyName] = false;
        }));

        return childrenList;
    }


    removingDataForAdministerWhichAreFromHeirGeneric(
        listDetails: any[],
        childrenList: ISurveySpouseChildernModel[]
    ): string[] {
        // Create a set of children names for fast lookup
        const childrenNames = new Set(childrenList.map(child => child.childrenName));
        // Filter out items from listDetails that are present in childrenList
        return listDetails.filter(item => !childrenNames.has(item));
    }


}