import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { FileUploadComponent } from "../file-upload/file-upload.component";
import { AccountingSurvey, IAttachment, IDownloadModel, IMatterModel, IS3BucketModel, Income, NewReportAssets } from '../model/api.interface';
import { LoaderService } from '../service/loader.service';
import { SAVE_ACCOUTNING_SURVERY } from '../graphQL/mutation';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { ConfirmPopUpComponent } from '../confirm-pop-up/confirm-pop-up.component';
import { MatDialog } from '@angular/material/dialog';
import { AttachmentType } from '../model/AttachmentType';
import { UploadService } from '../service/upload.service';
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';

@Component({
    selector: 'app-accounting-income',
    standalone: true,
    templateUrl: './accounting-income.component.html',
    styleUrls: ['./accounting-income.component.scss'],
    imports: [CommonModule, ReactiveFormsModule, FormsModule, MatDatepickerModule, MatNativeDateModule, FileUploadComponent],
    providers: [CurrencyPipe]
})
export class AccountingIncomeComponent implements OnInit {
    @Input() s3BucketModel = {} as IS3BucketModel;
    fileListToBeReturnedForRetirement: IAttachment[];
    fileListToBeReturnedForMoreExpenses: IAttachment[];
    newDiscoveredForm!: FormGroup;
    @Input() activeStep = 0;
    @Input() surveyTypeId = '';
    @Input() surveyModal = {} as AccountingSurvey;
    @Output() emitCurrectStep = new EventEmitter<number>();
    @Output() emitStepChange = new EventEmitter<number>();
    @Input() matterModal = {} as IMatterModel;
    @Input() isFromUI = false;
    @Input() isFromLawFirm = false;
    apiUrl: string;
    tenantId: string;
    isFormValid: boolean;
    toast: any;
    isDataSaved: boolean;
    isSubmitted: boolean;
    propertyType: string[] = [];
    format: string;
    additionalIncomeType: string;
    additionalIncomeTypeForMoreExpenses: string;
    additionalIncomeTypeForMoreProperty: string;
    name: string;
    nameForExpnses: string;
    nameForProperty: string;
    constructor(private $fb: FormBuilder, private loader: LoaderService, private toastr: ToastrService, private currencyPipe: CurrencyPipe,
        private dialog: MatDialog, private _uploadService: UploadService) {
        this.apiUrl = "";
        this.tenantId = "";
        this.isFormValid = false;
        this.isDataSaved = false;
        this.isSubmitted = false;
        this.fileListToBeReturnedForRetirement = [];
        this.fileListToBeReturnedForMoreExpenses = [];
        this.format = "image/png, image/gif, image/jpeg, .pdf, .docx,.doc,image/png, image/gif, image/jpeg, .pdf, .docx,.doc,application/pdf";
        this.additionalIncomeType = AttachmentType.AdditionalIncome;
        this.additionalIncomeTypeForMoreExpenses = AttachmentType.AdditionalExpenses;
        this.additionalIncomeTypeForMoreProperty = AttachmentType.AdditionalProperty;

        const matterName = localStorage.getItem('matterName');
        this.name = matterName + "_AdditionalIncome";
        this.nameForProperty = matterName + "_AdditionalProperty"
        this.nameForExpnses = matterName + "_MoreExpenses";
    }


    ngOnInit(): void {

        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;

        const teantId = localStorage.getItem('tenantId');
        this.tenantId = teantId!;

        this.createNewlyDiscoveredForm();



    }

    createNewlyDiscoveredForm() {
        this.newDiscoveredForm = this.$fb.group({
            haveAnyAdditionalIncome: [null],
            haveAnyMoreExpenses: [null],
            haveAnyMoreProperty: [null],

            additionalIncomes: this.$fb.array([]),
            moreExpenses: this.$fb.array([]),
            moreProperty: this.$fb.array([]),
        });
        this.populateAdditionalIncome();
        this.populateIncomeDetails();

        this.populateMoreExpenses();
        this.populateMoreExepensesDetails();

        //this.populateMoreProperty();
        //this.populateMorePropertyDetails();

        this.gettingMoreProperty();

    }

    populateAdditionalIncome() {
        const value = this.surveyModal.newlyDiscoveredIncomes.additionalIncomes.map(Vehicle => this.createAdditionalFormGroup(Vehicle));
        this.newDiscoveredForm.setControl('additionalIncomes', this.$fb.array(value));
    }


    get incomeDetailsForm() {
        return this.newDiscoveredForm.get('additionalIncomes') as FormArray;
    }

    get moreExpensesForm() {
        return this.newDiscoveredForm.get('moreExpenses') as FormArray;
    }

    get morePropertyForm() {
        return this.newDiscoveredForm.get('moreProperty') as FormArray;
    }


    gettingMoreProperty() {
        if (this.morePropertyForm.controls.length > 0) {
            this.morePropertyForm.controls.forEach((x: any, index: number) => {
                this.propertyType[index] = x.get("propertyName").value;
            })
        }
    }

    private createAdditionalFormGroup(income: Income): FormGroup {

        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            sourceOfIncome: [income.sourceOfIncome, [Validators.required]],
            date: [income.date, [Validators.required]],
            docs: [income.docs],


        });
    }

    private createMoreExpensesFormGroup(income: Income): FormGroup {

        return this.$fb.group({
            amount: [this.currencyPipe.transform(income.amount, 'USD', '', '1.0-2', 'en-US') || '', [Validators.required]],
            sourceOfIncome: [income.sourceOfIncome, [Validators.required]],
            date: [income.date, [Validators.required]],
            docs: [income.docs],


        });
    }
    addIncomeDetails() {
        const vehicalDetailsArray = this.newDiscoveredForm.get('additionalIncomes') as FormArray;
        vehicalDetailsArray.push(this.createIncomeFormGroupNew(new Income()));
        vehicalDetailsArray.controls.forEach((control) => {
            control.get("amount")?.addValidators(Validators.required);
            control.get("date")?.addValidators(Validators.required);
            control.get("sourceOfIncome")?.addValidators(Validators.required);
        });
    }

    addMoreExpensesDetails() {
        const vehicalDetailsArray = this.newDiscoveredForm.get('moreExpenses') as FormArray;
        vehicalDetailsArray.push(this.createMoreExpensesFormGroup(new Income()));
        vehicalDetailsArray.controls.forEach((control) => {
            control.get("amount")?.addValidators(Validators.required);
            control.get("date")?.addValidators(Validators.required);
            control.get("sourceOfIncome")?.addValidators(Validators.required);
        });
    }

    private populateIncomeDetails() {
        this.newDiscoveredForm.controls['haveAnyAdditionalIncome'].setValue(this.surveyModal.newlyDiscoveredIncomes.haveAnyAdditionalIncome)

        const vehicalDetailsArray = this.surveyModal.newlyDiscoveredIncomes.additionalIncomes.map(income => this.$fb.group({
            amount: [income.amount, [Validators.required]],
            date: [income.date, [Validators.required]],
            docs: [income.docs],
            sourceOfIncome: [income.sourceOfIncome, [Validators.required]],
        }));
        this.newDiscoveredForm.setControl('additionalIncomes', this.$fb.array(vehicalDetailsArray));

    }

    private createIncomeFormGroupNew(income: Income): FormGroup {
        return this.$fb.group({
            amount: [income.amount, [Validators.required]],
            date: [income.date, [Validators.required]],
            docs: [income.docs],
            sourceOfIncome: [income.sourceOfIncome, [Validators.required]],
        });
    }
    private createMoreExpensesFormGroupNew(income: Income): FormGroup {
        return this.$fb.group({
            amount: [income.amount, [Validators.required]],
            date: [income.date, [Validators.required]],
            docs: [income.docs],
            sourceOfIncome: [income.sourceOfIncome, [Validators.required]],
        });
    }

    remove(formDetails: any, key: any) {
        this.newDiscoveredForm.get(`${key}`)?.valueChanges.subscribe((value) => {
            const vehicalDetailsArray = this.newDiscoveredForm.get(`${formDetails}`) as FormArray;
            if (!value) {
                // If 'No' is selected, clear the vehicalDetails FormArray
                while (vehicalDetailsArray.length > 0) {
                    vehicalDetailsArray.removeAt(0);
                    vehicalDetailsArray.clearValidators;
                }
            }
        });
    }

    removechildernDetails(formDetails: any, key: any, index: number) {
        const vehicalDetailsArray = this.newDiscoveredForm.get(`${formDetails}`) as FormArray;
        vehicalDetailsArray.removeAt(index);
    }

    goToNextStep(): void {
        this.saveAccoutningSurveyByFetch();
    }


    get additionalIncomeForm() {
        return this.newDiscoveredForm.get('additionalIncomes') as FormArray;
    }

    async saveAccoutningSurveyByFetch() {

        this.newDiscoveredForm.updateValueAndValidity();
        if (this.newDiscoveredForm.valid) {
            this.removingCommasFromAmount();
            this.isSubmitted = true;
            this.isFormValid = true;
            this.surveyModal.newlyDiscoveredIncomes = this.newDiscoveredForm.value;
            const model = this.surveyModal;

            this.loader.setLoading(true);
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this.tenantId
                },
                body: JSON.stringify({
                    query: SAVE_ACCOUTNING_SURVERY,
                    variables: {
                        parameter: model,
                    },
                })

            })
            const rsponseBody = await response.json();

            this.isDataSaved = rsponseBody.data.updateAccountSurvey;
            if (this.isDataSaved) {

                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
                this.toast = {
                    message: 'Survey Updated Successfully!',
                    title: 'Success',
                    type: "s",
                    ic: {
                        timeOut: 2500,
                        closeButton: true,
                    } as IndividualConfig,
                };
                this.toastr.success(
                    this.toast.message,
                    this.toast.title,
                    this.toast.ic,
                );
                this.emitStepChange.emit(this.activeStep + 1);
            }

        }

        else {
            this.isSubmitted = true;
            this.newDiscoveredForm.updateValueAndValidity();
            this.toast = {
                message: 'Please fill out all required fields before submitting. Thank you!',
                title: 'Error',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

            this.toastr.error(
                this.toast.message,
                this.toast.title,
                this.toast.ic,
            );
        }
    }


    async saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile() {

        this.newDiscoveredForm.updateValueAndValidity();
        if (this.newDiscoveredForm.valid) {
            this.removingCommasFromAmount();
            this.isSubmitted = true;
            this.isFormValid = true;
            this.surveyModal.newlyDiscoveredIncomes = this.newDiscoveredForm.value;
            const model = this.surveyModal;
            this.loader.setLoading(true);
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this.tenantId
                },
                body: JSON.stringify({
                    query: SAVE_ACCOUTNING_SURVERY,
                    variables: {
                        parameter: model,
                    },
                })

            })
            const rsponseBody = await response.json();

            this.isDataSaved = rsponseBody.data.updateAccountSurvey;
            if (this.isDataSaved) {
                this.toast = {
                    message: 'File Uploaded Successfully!',
                    title: 'Error',
                    type: "s",
                    ic: {
                        timeOut: 2500,
                        closeButton: true,
                    } as IndividualConfig,
                };

                this.toastr.success(
                    this.toast.message,
                    this.toast.title,
                    this.toast.ic,
                );
                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
            }

        }
        else {
            this.isSubmitted = false;
            this.newDiscoveredForm.updateValueAndValidity();
            this.toast = {
                message: 'Please fill out all required fields before submitting. Thank you!',
                title: 'Error',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

            //this.toastr.error(
            //    this.toast.message,
            //    this.toast.title,
            //    this.toast.ic,
            //);
        }
    }

    async removingCommasFromAmount() {
        let unformattedValue = this.surveyModal.newlyDiscoveredIncomes.additionalIncomes;
        unformattedValue.map((item) => {
            const cleanedvalue = item.amount?.replace(/[^\d.-]/g, '');
            if (cleanedvalue) {
                item.amount = cleanedvalue
            }
            return item
        });

        unformattedValue = this.surveyModal.newlyDiscoveredIncomes.moreExpenses;
        unformattedValue.map((item) => {
            const cleanedvalue = item.amount?.replace(/[^\d.-]/g, '');
            if (cleanedvalue) {
                item.amount = cleanedvalue
            }
            return item
        });

        unformattedValue = this.surveyModal.newlyDiscoveredIncomes.moreProperty;
        unformattedValue.map((item) => {
            const cleanedvalue = item.amount?.replace(/[^\d.-]/g, '');
            if (cleanedvalue) {
                item.amount = cleanedvalue
            }
            return item
        })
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

    validateNoRoundOff(e: any, index: number, formfield: string, formArrayName: string) {
        if (e.target.value === '') {
            console.log("");
        } else {
            let unFormattedValue = e.target.value.replace(/,/g, ''); // Remove existing commas
            // Check if the input contains a decimal point
            if (!unFormattedValue.includes('.')) {
                // If not, append '.00' to ensure two decimal places are always displayed
                unFormattedValue += '.00';
            }
            // Convert the value to a number and round it to two decimal places
            const numberValue = parseFloat(unFormattedValue);
            // Format the number with commas
            const formattedValue = numberValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            // Assign the formatted value to the input field
            e.target.value = formattedValue;
        }
    }

    populateMoreExpenses() {
        this.surveyModal.newlyDiscoveredIncomes.moreExpenses.map(Vehicle => this.createMoreExpensesFormGroup(Vehicle));
        const formArray = this.newDiscoveredForm.get('moreExpenses') as FormArray;
        this.newDiscoveredForm.setControl('moreExpenses', formArray);
    }

    private populateMoreExepensesDetails() {
        this.newDiscoveredForm.controls['haveAnyMoreExpenses'].setValue(this.surveyModal.newlyDiscoveredIncomes.haveAnyMoreExpenses)
        this.surveyModal.newlyDiscoveredIncomes.moreExpenses.map(Vehicle => this.createMoreExpensesFormGroupNew(Vehicle));

        const vehicalDetailsArray = this.surveyModal.newlyDiscoveredIncomes.moreExpenses.map(income => this.$fb.group({
            amount: [income.amount, [Validators.required]],
            date: [income.date, [Validators.required]],
            docs: [income.docs],
            sourceOfIncome: [income.sourceOfIncome, [Validators.required]],
        }));
        this.newDiscoveredForm.setControl('moreExpenses', this.$fb.array(vehicalDetailsArray));
    }

    addMoreExpenses() {
        const vehicalDetailsArray = this.newDiscoveredForm.get('moreExpenses') as FormArray;
        vehicalDetailsArray.push(this.createMoreExpensesFormGroup(new Income()));
        vehicalDetailsArray.controls.forEach((control) => {
            control.get("amount")?.addValidators(Validators.required);
            control.get("date")?.addValidators(Validators.required);
            control.get("sourceOfIncome")?.addValidators(Validators.required);
        });
    }
    // =======================new Asssets reoprt============================


        private createMorePropertyFormGroup(income: NewReportAssets): FormGroup {
            return this.$fb.group({
                amount: [income.amount, [Validators.required]],
                date: [income.date, [Validators.required]],
                docs: [income.docs],
                sourceOfIncome: [income.sourceOfIncome, [Validators.required]],
                propertyName:[income.propertyName, [Validators.required]],
                streetAddress:[income.streetAddress, [Validators.required]],
                country:[income.country, [Validators.required]],
                city:[income.city, [Validators.required]],
                state:[income.state, [Validators.required]],
                zipCode:[income.zipCode, [Validators.required]],
                description: [income.description || ''],
               
            });
        }


        addMorePropertyDetails() {
            const vehicalDetailsArray = this.newDiscoveredForm.get('moreProperty') as FormArray;
            vehicalDetailsArray.push(this.createMorePropertyFormGroup(new NewReportAssets()));
            vehicalDetailsArray.controls.forEach((control) => {
                control.get("amount")?.addValidators(Validators.required);
                control.get("date")?.addValidators(Validators.required);
                control.get("sourceOfIncome")?.addValidators(Validators.required);
                control.get("propertyName")?.addValidators(Validators.required);
                control.get("streetAddress")?.addValidators(Validators.required);
                control.get("country")?.addValidators(Validators.required);
                control.get("city")?.addValidators(Validators.required);
                control.get("state")?.addValidators(Validators.required);
                control.get("zipCode")?.addValidators(Validators.required);
               
                
            });
            // this.propertyType.push('');
        }

    onPropertyNameChange(event: any, index: number) {
        const value = event.target.value;
        this.propertyType[index] = value;
        if (value !== "Real Property" && this.morePropertyForm.controls.length > 0 && this.morePropertyForm.controls[index].get("description") != null && this.morePropertyForm.controls[index].get("description")?.value != null) {
            this.morePropertyForm.controls[index].get("description")?.patchValue("");
        }
        if (value == "Real Property") {
            this.morePropertyForm.controls[index].get("sourceOfIncome")?.patchValue(null);
            this.morePropertyForm.controls[index].get("sourceOfIncome")?.removeValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("sourceOfIncome")?.clearAsyncValidators();
            this.morePropertyForm.controls[index].get("sourceOfIncome")?.updateValueAndValidity();


            this.morePropertyForm.controls[index].get("streetAddress")?.patchValue(null);
            this.morePropertyForm.controls[index].get("streetAddress")?.addValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("streetAddress")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("country")?.patchValue("US");
            this.morePropertyForm.controls[index].get("country")?.addValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("country")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("state")?.patchValue("OH");
            this.morePropertyForm.controls[index].get("state")?.addValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("state")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("city")?.patchValue(null);
            this.morePropertyForm.controls[index].get("city")?.addValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("city")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("zipCode")?.patchValue(null);
            this.morePropertyForm.controls[index].get("zipCode")?.addValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("zipCode")?.updateValueAndValidity();

        }
        else {
            this.morePropertyForm.controls[index].get("sourceOfIncome")?.addValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("sourceOfIncome")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("streetAddress")?.patchValue(null);
            this.morePropertyForm.controls[index].get("streetAddress")?.removeValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("streetAddress")?.clearAsyncValidators();
            this.morePropertyForm.controls[index].get("streetAddress")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("country")?.patchValue(null);
            this.morePropertyForm.controls[index].get("country")?.removeValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("country")?.clearAsyncValidators();
            this.morePropertyForm.controls[index].get("country")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("state")?.patchValue(null);
            this.morePropertyForm.controls[index].get("state")?.removeValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("state")?.clearAsyncValidators();
            this.morePropertyForm.controls[index].get("state")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("city")?.patchValue(null);
            this.morePropertyForm.controls[index].get("city")?.removeValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("city")?.clearAsyncValidators();
            this.morePropertyForm.controls[index].get("city")?.updateValueAndValidity();

            this.morePropertyForm.controls[index].get("zipCode")?.patchValue(null);
            this.morePropertyForm.controls[index].get("zipCode")?.removeValidators([Validators.required]);
            this.morePropertyForm.controls[index].get("zipCode")?.clearAsyncValidators();
            this.morePropertyForm.controls[index].get("zipCode")?.updateValueAndValidity();
        }
    }




    populateMoreProperty() {
        this.surveyModal.newlyDiscoveredIncomes.moreProperty.map(Vehicle => this.createMorePropertyFormGroup(Vehicle));
        const formArray = this.newDiscoveredForm.get('moreProperty') as FormArray;
        this.newDiscoveredForm.setControl('moreProperty', formArray);
    }


    private populateMorePropertyDetails() {
        this.newDiscoveredForm.controls['haveAnyMoreProperty'].setValue(this.surveyModal.newlyDiscoveredIncomes.haveAnyMoreProperty)
        this.surveyModal.newlyDiscoveredIncomes.moreProperty.map(Vehicle => this.createMorePropertyFormGroup(Vehicle));

                const vehicalDetailsArray = this.surveyModal.newlyDiscoveredIncomes.moreProperty.map(income => this.$fb.group({
                    amount: [income.amount, [Validators.required]],
                    date: [income.date, [Validators.required]],
                    docs: [income.docs],
                    sourceOfIncome: [income.sourceOfIncome, [Validators.required]],
                    propertyName: [income.propertyName, [Validators.required]],
                    streetAddress: [income.streetAddress, [Validators.required]],
                    country: [income.country, [Validators.required]],
                    city: [income.city, [Validators.required]],
                    state: [income.state, [Validators.required]],
                    zipCode: [income.zipCode, [Validators.required]],
                    description: [income.description || ''],
                    

                }));
                this.newDiscoveredForm.setControl('moreProperty', this.$fb.array(vehicalDetailsArray));
                const formArray = this.newDiscoveredForm.get('moreProperty') as FormArray;

                // formArray.controls.forEach(x => {
                //     x.controls['propertyName'].valueChanges.subscribe(res => console.log('res====',res));
                // });

                formArray.controls.forEach(x => {
                    if (x instanceof FormGroup) {
                        (x as FormGroup).controls['propertyName'].valueChanges.subscribe(res => console.log(''));
                    }
                });
                

                // vehicalDetailsArray.forEach(x => {
                //     x.controls['propertyName'].valueChanges.subscribe(res => console.log('res====',res));
                // });
            }

            goToPrevStep(): void {
                this.emitStepChange.emit(this.activeStep - 1);
            }






    getDocumentName(getDocumentName: string, index: string) {
        return this.name
    }

    getDocumentNameForExpenses(getDocumentName: string, index: string) {
        return this.nameForExpnses
    }

    getDocumentNameForProperty(getDocumentName: string, index: string) {
        return this.nameForProperty
    }

    addItemAdditionalIncome(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForRetirement = newItem;
        this.surveyModal.newlyDiscoveredIncomes.additionalIncomes[index].docs = [];
        this.surveyModal.newlyDiscoveredIncomes.additionalIncomes[index].docs = (newItem);
        this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();

    }


    addItemAdditionalProperty(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForRetirement = newItem;
        this.surveyModal.newlyDiscoveredIncomes.moreProperty[index].docs = [];
        this.surveyModal.newlyDiscoveredIncomes.moreProperty[index].docs = (newItem);
        this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();

    }

    addItemAdditionalExpenses(newItem: IAttachment[], index: number) {
        this.fileListToBeReturnedForRetirement = newItem;
        this.surveyModal.newlyDiscoveredIncomes.moreExpenses[index].docs = [];
        this.surveyModal.newlyDiscoveredIncomes.moreExpenses[index].docs = (newItem);
        this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();

    }


    async confirmPopUp(): Promise<void> {

        this.newDiscoveredForm.updateValueAndValidity();
        if (this.newDiscoveredForm.valid) {
            this.removingCommasFromAmount();
            this.isSubmitted = true;
            this.isFormValid = true;
            this.surveyModal.newlyDiscoveredIncomes = this.newDiscoveredForm.value;
            const model = this.surveyModal;
            model.documents = [];
            this.loader.setLoading(true);
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this.tenantId
                },
                body: JSON.stringify({
                    query: SAVE_ACCOUTNING_SURVERY,
                    variables: {
                        parameter: model,
                    },
                })

            })
            const rsponseBody = await response.json();

            this.isDataSaved = rsponseBody.data.updateAccountSurvey;
            if (this.isDataSaved) {

                setTimeout(() => {
                    this.loader.setLoading(false)
                }, 2000)
                const dialogRef = this.dialog.open(ConfirmPopUpComponent, {
                    width: '600px',
                    height: '300px',
                    data: {
                        isFromLawFirm: this.isFromLawFirm // Pass isFromLawFirm to the dialog
                    }

                });
            }

        }
        else {
            this.isSubmitted = true;
            this.newDiscoveredForm.updateValueAndValidity();
            this.toast = {
                message: 'Please fill out all required fields before submitting. Thank you!',
                title: 'Error',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

            this.toastr.error(
                this.toast.message,
                this.toast.title,
                this.toast.ic,
            );
        }


    }


    getVehicleDetail(index: number) {
        if (this.additionalIncomeForm.controls[index].get('docs') != null)
            return this.additionalIncomeForm.controls[index].get('docs')?.value;
        else
            return this.fileListToBeReturnedForRetirement;
    }

    getMorePropertyDetail(index: number) {
        if (this.morePropertyForm.controls[index].get('docs') != null)
            return this.morePropertyForm.controls[index].get('docs')?.value;
        else
            return this.fileListToBeReturnedForMoreExpenses;
    }


    getMoreExpensesDetail(index: number) {
        if (this.moreExpensesForm.controls[index].get('docs') != null)
            return this.moreExpensesForm.controls[index].get('docs')?.value;
        else
            return this.fileListToBeReturnedForMoreExpenses;
    }


    deleteFile(i: number, fileName: string, documentType: number, list: IAttachment[], i2: number) {
        if (confirm("Are you sure to delete the file " + fileName)) {
            if (documentType == 1) {
                list.splice(i2, 1);
            }
            else if (documentType == 2) {
                list.splice(i2, 1);
            }
            this.surveyModal.newlyDiscoveredIncomes.additionalIncomes[i].docs = [];
            this.surveyModal.newlyDiscoveredIncomes.additionalIncomes[i].docs = (list);
            this.saveAccoutningSurveyByFetchForDeletionAndUpdationOfFile();
        }

    }

    downloadFile(key: string, fileName: string) {
        this.loader.setFileLoading(true);
        this._uploadService.downloadFile(key, this.s3BucketModel).then(response => {
            // Handle the file download here
            console.log('File downloaded:');

            const uint8Array = response.Body;
            const blob = new Blob([uint8Array]);
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(blob);
            downloadLink.download = fileName;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            this.loader.setFileLoading(false);
        })
            .catch(error => {
                console.error('Error downloading file:', error);
                this.loader.setFileLoading(false);
            });;
    }

    async viewDoc(file: IAttachment) {
        const downloadModel = new IDownloadModel();
        downloadModel.file = file;
        downloadModel.s3BucketModel = this.s3BucketModel;
        const dialogRef = this.dialog.open(FileViewerComponent, {
            width: '700px',
            height: '700px',
            data: {
                downloadModel
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (!result) {
                window.self.close();
            }
        })
    }

}
