/* eslint-disable @typescript-eslint/no-inferrable-types */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable prefer-const */
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { SurveyDecedentAssetsComponent } from '../survey-decedent-assets/survey-decedent-assets.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SurveyDecedentHeirsComponent } from '../survey-decedent-heirs/survey-decedent-heirs.component';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { SearchableDropdownComponent } from '../searchable-dropdown/searchable-dropdown.component';
import { ISurveyModel, ISurveySpouseChildernModel } from '../model/api.interface';
import { DateUtilsService } from 'libs/survey/src/services/date-utils.service';

@Component({
    selector: 'app-client-details-questions',
    standalone: true,
    imports: [CommonModule, FormsModule, SurveyDecedentAssetsComponent,
        SurveyDecedentHeirsComponent, MatDatepickerModule,
        MatFormFieldModule, MatSelectModule, MatFormFieldModule,
        MatDialogModule, NgxMaterialTimepickerModule, ReactiveFormsModule, SearchableDropdownComponent
    ],
    templateUrl: './survey-client-details-dialog.component.html',
    styleUrls: ['./survey-client-details-dialog.component.scss'],
    providers: [CurrencyPipe]
})
export class SurveyClientDetailsDialogComponent implements OnInit {
    phoneNumberMinLengthError: boolean = false;
    zipCodeMinLengthError: boolean = false;
    isStreetAddressValid: boolean = true;
    isNameValid: boolean = true;
    isZipCodeValid: boolean = true;
    isPhoneNumberValid: boolean = true;
    isCountyValid: boolean = true;
    isCityValid: boolean = true;
    isDateOfBirthValid: boolean = true;
    countyList: OptionList[] = [];
    decedentHeir: ISurveySpouseChildernModel[] = [];;
    decedentHeirDouplicate: ISurveySpouseChildernModel[] = [];
    children: ISurveySpouseChildernModel = {} as ISurveySpouseChildernModel;;
    childName: string;
    maxDate: Date;
    surveyModal = {} as ISurveyModel;
    isSubmitted: boolean = false;
    constructor(public dialogRef: MatDialogRef<SurveyClientDetailsDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _dateUtils: DateUtilsService) {
        this.childName = "";
        this.countyList = this.data.countyList;
        this.maxDate = new Date();
        this.surveyModal = this.data.surveyModal;



    }


    ngOnInit(): void {
        this.decedentHeir = this.surveyModal.decedentHeir.childrens;
        this.decedentHeirDouplicate = this.surveyModal.decedentHeir.childrens;
        localStorage.setItem('decedentHeir', JSON.stringify(this.decedentHeir));
        this.childName = this.data.data.property;
        localStorage.setItem('selectedDecedentHeir', JSON.stringify(this.childName));
        let selectedHeir = this.decedentHeir.filter((s: ISurveySpouseChildernModel, indexs: number) => s.childrenName == (this.childName) && indexs == this.data.index);
        if (selectedHeir.length == 0) {
            selectedHeir = this.decedentHeir.filter((s: ISurveySpouseChildernModel) => s.childrenName == (this.childName));
        }
        if (selectedHeir.length == 0) {
            return;
        }
        this.children = selectedHeir[0];
        // Parse dateOfBirth for timezone independence
        if (this.children.dateOfBirth) {
            this.children.dateOfBirth = this.children.dateOfBirth;
        }
    }

    revertingChanges() {
        const decedentHeir = localStorage.getItem("decedentHeir");

        if (decedentHeir != "" && decedentHeir != undefined) {
            this.decedentHeir = JSON.parse(decedentHeir);
            this.surveyModal.decedentHeir.childrens = this.decedentHeir;
        }

        const selectedDecedentHeir = localStorage.getItem("selectedDecedentHeir");

        if (selectedDecedentHeir != "" && selectedDecedentHeir != undefined) {
            this.decedentHeir = JSON.parse(selectedDecedentHeir);
            this.childName = selectedDecedentHeir;
        }

        this.dialogRef.close({ close: true });
    }

    saveChanges() {
        this.deletingSpacesFromChildren();
        this.isSubmitted = true;
        const isFormValid = this.checkForFormValid();

        // Format dateOfBirth for storage before saving
        if (this.children.dateOfBirth && this.children.dateOfBirth !== "") {
            this.children.dateOfBirth = this._dateUtils.formatDateForStorage(this.children.dateOfBirth);
        }

        if (isFormValid) {
            localStorage.setItem('decedentHeir', JSON.stringify(this.decedentHeir));
            this.dialogRef.close({ close: true, data: this.decedentHeir, type: 'Edit', status: 'Save', changeValue: this.children });
        }
    }

    checkForFormValid(): boolean {
        if (this.children.childrenName == undefined || this.children.childrenName == "") {
            this.isNameValid = false;
        }
        else {
            this.isNameValid = true;
        }

        if (this.children.streetAddress1 == undefined || this.children.streetAddress1 == "") {
            this.isStreetAddressValid = false;
        }
        else {
            this.isStreetAddressValid = true;
        }

        if (this.children.zipCode == undefined || this.children.zipCode == "") {
            this.isZipCodeValid = false;
        }
        else {
            if (this.children.zipCode.length < 5) {
                this.isZipCodeValid = false;
                this.zipCodeMinLengthError = true;
            }
            else {
                this.isZipCodeValid = true;
                this.zipCodeMinLengthError = false;
            }
            this.isZipCodeValid = true;
        }

        if (this.children.phoneNo == undefined || this.children.phoneNo == "") {
            this.isPhoneNumberValid = true;
        }
        else {
            if (this.children.phoneNo.length < 14) {
                this.isPhoneNumberValid = false;
                this.phoneNumberMinLengthError = true;
            }
            else {
                this.isPhoneNumberValid = true;
                this.phoneNumberMinLengthError = false;
            }
        }

        if (this.children.city == undefined || this.children.city == "") {
            this.isCityValid = false;
        }
        else {
            this.isCityValid = true;
        }


        if (this.isNameValid && this.isStreetAddressValid && this.isZipCodeValid && this.isCityValid && this.isPhoneNumberValid && this.isCountyValid) {
            return true;
        }
        else {
            return false;
        }




    }

    charitableTrustClicked(event: any, children: any) {
        if (event.target.checked) {
            this.children.relationship = "Charitable Trust";
        }
        else {
            this.children.relationship = "Other Family Member";
        }
    }

    applyMask(event: any): void {
        let inputValue = event.target.value.replace(/\D/g, '');
        if (inputValue.length <= 10) {
            inputValue = inputValue.replace(/(\d{3})(\d{0,3})(\d{0,4})/, '($1)-$2-$3');
            this.children.phoneNo = inputValue;
        }
    }

    changeInValue(e: any) {
        if (e.target.textContent != null) {
            this.children.county = e.target.textContent.replace(/\s/g, "");;
        }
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

    removeHeirFromList() {
        const findIndex = this.decedentHeir.findIndex((s: any, indexs: number) => s.childrenName == this.data.data.property);
        this.decedentHeir.splice(findIndex, 1);
        localStorage.setItem('decedentHeir', JSON.stringify(this.decedentHeir));
        this.dialogRef.close({ close: true, data: this.decedentHeir, type: 'Delete', status: 'Save' });
    }


    deletingSpacesFromChildren() {
        this.children.childrenName = this.children.childrenName?.trimStart().trimEnd();
        this.children.addressType = this.children.addressType?.trimStart().trimEnd();
        this.children.city = this.children.city?.trimStart().trimEnd();
        this.children.state = this.children.state?.trimStart().trimEnd();
        this.children.country = this.children.country?.trimStart().trimEnd();
        this.children.dateOfBirth = this.children.dateOfBirth?.trimStart().trimEnd();
        this.children.phoneNo = this.children.phoneNo?.trimStart().trimEnd();
        this.children.relationship = this.children.relationship?.trimStart().trimEnd();
        this.children.streetAddress1 = this.children.streetAddress1?.trimStart().trimEnd();
        this.children.zipCode = this.children.zipCode?.trimStart().trimEnd();
    }
}
export class OptionList {
    constructor() {
        this.option = "";
        this.value = "";
    }
    option: string;
    value: string;
}



