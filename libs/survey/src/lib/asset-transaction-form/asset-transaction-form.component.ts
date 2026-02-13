import { ChangeDetectorRef, Component, HostListener, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { ViewChild, ElementRef } from '@angular/core';
import { LoaderService } from '../service/loader.service';
import { SAVE_OPENING_SURVERY } from '../graphQL/mutation';
import { IS3BucketModel, ISurveyModel, ISurveyTransferModal } from '../model/api.interface';
import { AttachmentType } from '../model/AttachmentType';
import { UploadService } from '../service/upload.service';
import { NumericDirective } from '../directives/numeric.directive';
import { ZipcodeValidators } from '../directives/zipcode.validators';

type DataArray = string[];
type DataObject = Record<string, any>;
type Data = DataArray | DataObject;
interface UploadedFile {
  name: string, 
  status: string, 
  progress: number
}

@Component({
  selector: 'app-assets-transaction-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, NumericDirective],
  templateUrl: './asset-transaction-form.component.html',
  styleUrls: ['./asset-transaction-form.component.scss'],
})
export class AssetTransactionFormComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  soldForm!: FormGroup;
  transferForm!: FormGroup;
  selectedAction: 'sold' | 'transfer' = 'sold';
  states = [
    { value: '', display: 'Select State' },
    { value: 'AK', display: 'Alaska' },
    { value: 'AL', display: 'Alabama' },
    { value: 'AR', display: 'Arkansas' },
    { value: 'AS', display: 'American Samoa' },
    { value: 'AZ', display: 'Arizona' },
    { value: 'CA', display: 'California' },
    { value: 'CO', display: 'Colorado' },
    { value: 'CT', display: 'Connecticut' },
    { value: 'DC', display: 'District of Columbia' },
    { value: 'DE', display: 'Delaware' },
    { value: 'FL', display: 'Florida' },
    { value: 'GA', display: 'Georgia' },
    { value: 'GU', display: 'Guam' },
    { value: 'HI', display: 'Hawaii' },
    { value: 'IA', display: 'Iowa' },
    { value: 'ID', display: 'Idaho' },
    { value: 'IL', display: 'Illinois' },
    { value: 'IN', display: 'Indiana' },
    { value: 'KS', display: 'Kansas' },
    { value: 'KY', display: 'Kentucky' },
    { value: 'LA', display: 'Louisiana' },
    { value: 'MA', display: 'Massachusetts' },
    { value: 'MD', display: 'Maryland' },
    { value: 'ME', display: 'Maine' },
    { value: 'MI', display: 'Michigan' },
    { value: 'MN', display: 'Minnesota' },
    { value: 'MO', display: 'Missouri' },
    { value: 'MP', display: 'Northern Mariana Islands' },
    { value: 'MS', display: 'Mississippi' },
    { value: 'MT', display: 'Montana' },
    { value: 'NC', display: 'North Carolina' },
    { value: 'ND', display: 'North Dakota' },
    { value: 'NE', display: 'Nebraska' },
    { value: 'NH', display: 'New Hampshire' },
    { value: 'NJ', display: 'New Jersey' },
    { value: 'NM', display: 'New Mexico' },
    { value: 'NV', display: 'Nevada' },
    { value: 'NY', display: 'New York' },
    { value: 'OH', display: 'Ohio' },
    { value: 'OK', display: 'Oklahoma' },
    { value: 'OR', display: 'Oregon' },
    { value: 'PA', display: 'Pennsylvania' },
    { value: 'PR', display: 'Puerto Rico' },
    { value: 'RI', display: 'Rhode Island' },
    { value: 'SC', display: 'South Carolina' },
    { value: 'SD', display: 'South Dakota' },
    { value: 'TN', display: 'Tennessee' },
    { value: 'TX', display: 'Texas' },
    { value: 'UM', display: 'United States Minor Outlying Islands' },
    { value: 'UT', display: 'Utah' },
    { value: 'VA', display: 'Virginia' },
    { value: 'VI', display: 'Virgin Islands, U.S.' },
    { value: 'VT', display: 'Vermont' },
    { value: 'WA', display: 'Washington' },
    { value: 'WI', display: 'Wisconsin' },
    { value: 'WV', display: 'West Virginia' },
    { value: 'WY', display: 'Wyoming' }
  ];
  tableHeader: string[] = [];
  tableBody: any[] = [];
  assetData: any = [];
  documentsArr: Array<{ name: string, status: string, progress: number }> = [];
  readonly MAX_FILE_SIZE_MB = 50;
  readonly MAX_FILE_SIZE_BYTES = this.MAX_FILE_SIZE_MB * 1024 * 1024;
  draggingFile: File | null = null;
  isDragOver = false;
  isUpload = false;
  isSubmitted = false;
  tenantId: string;
  apiUrl: string;
  isDataSaved: boolean;
  transferSurveyModal: ISurveyTransferModal;
  matterName: string | null = '';
  documentName: string = '';
  documentType: string = '';
  s3BucketModel: IS3BucketModel = {} as IS3BucketModel;
  attachmentList: any = [];
  selectedFiles: any[] = [];
  surveyModal: ISurveyModel = {} as ISurveyModel;
  selectedAsset: any = [];
  prefilledData: any = {};
  toast!: any;
  isMoreThan50Size: boolean = false;
  uploadedFiles!: File[];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private toastr: ToastrService,
    private dialogRef: MatDialogRef<AssetTransactionFormComponent>,
    private loader: LoaderService,
    private uploadService: UploadService
  ) {
    this.tenantId = '';
    this.apiUrl = '';
    this.isDataSaved = false;
    this.transferSurveyModal = new ISurveyTransferModal();
  }

  ngOnInit(): void {
    this.surveyModal = this.data.surveyModal;
    this.selectedAsset = this.getTable(this.data.tableName);
    if(this.data.btnText === 'Update') {
      this.prefilledData = this.selectedAsset[this.data.index].soldTransferUsers[0]
    }
    this.createForm(this.data.btnText)
    
    this.transferForm = this.fb.group({
      transferName: [''],
      transferDate: [''],
      transferDetails: ['']
    });

    // Initialize the selected action
    this.selectedAction = 'sold';
    if (this.data && this.data.tableData.tableHeader && this.data.tableData.tableBody) {
      this.tableHeader = this.data.tableData.tableHeader;
      // Assuming tableBody is an array of objects
      const { btnText, ...removeBtnText } = this.data.tableData.tableBody[this.data.index]
      const sortedData = removeBtnText
      this.tableBody.push(sortedData)
      this.mergeData(this.tableHeader, this.tableBody)
    }
    this.matterName = localStorage.getItem('matterName');
    this.documentName = this.matterName + `_${this.data.tableName.split(" ")[0]}AssetsTransfer`;
    this.documentType = AttachmentType.VehicleAssetTransfer;
    this.s3BucketModel = this.data.s3BucketModel;
    this.attachmentList = this.getAttachmentList(this.data.tableName);
    if(this.attachmentList) {
      this.attachmentList.map((file: any) => {
        this.documentsArr.push({ name: file.name, status: 'complete', progress: 100 });
      });
    }
  }

  createForm(text: 'Update' | 'Transfer'): void {
    if(text === 'Transfer') {
      this.soldForm = this.fb.group({
        userName: ['', [Validators.required, Validators.maxLength(30)]],
        actualValue: ['', Validators.required],
        soldValue: ['', Validators.required],
        streetAddress: [''],
        city: [''],
        state: [''],
        zipCode: ['', [ZipcodeValidators.zipcode(false)]],
      });
    } else {
      this.soldForm = this.fb.group({
        userName: [ this.prefilledData.userName, [ Validators.required, Validators.maxLength(30) ] ],
        actualValue: [ this.prefilledData.actualValue, Validators.required ],
        soldValue: [ this.prefilledData.soldValue, Validators.required ],
        streetAddress: [ this.prefilledData.streetAddress ],
        city: [ this.prefilledData.city ],
        state: [ this.prefilledData.state ],
        zipCode: [ this.prefilledData.zipCode, [ZipcodeValidators.zipcode(false)] ],
      });
    }
  }

  getAttachmentList(tableName: string): any {
    if (tableName) {
      if (tableName === 'Vehicle') {
        return this.surveyModal.decedentAssets.vehicalDetails[this.data.index].soldTransferAttachments;
      } else if (tableName === 'Real Estate Properties') {
        return this.surveyModal.decedentAssets.realEstates[this.data.index].soldTransferAttachments;
      } else if (tableName === 'Bank Account') {
        return this.surveyModal.decedentAssets.bankDetails[this.data.index].soldTransferAttachments;
      } else if (tableName === 'Uncashed Cheque') {
        return this.surveyModal.decedentAssets.uncashedCheckDetails[this.data.index].soldTransferAttachments;
      } else if (tableName === 'Business') {
        return this.surveyModal.decedentAssets.ownBusinessDetails[this.data.index].soldTransferAttachments;
      } else if (tableName === 'Investments') {
        return this.surveyModal.decedentAssets.investmentDetails[this.data.index].soldTransferAttachments;
      } else if (tableName === 'Life Insurance Policies') {
        return this.surveyModal.decedentAssets.lifeInsurancePolicies[this.data.index].soldTransferAttachments;
      } else if (tableName === 'Personal Property') {
        return this.surveyModal.decedentAssets.valuablePersonalProperties[this.data.index].soldTransferAttachments;
      } else if (tableName === 'Settlement or Judgment Award') {
        return this.surveyModal.decedentAssets.expectedMoneyDetails[this.data.index].soldTransferAttachments;
      }
    }
  }
  
  getTable(tableName: string): any {
    if (tableName) {
      if (tableName === 'Vehicle') {
        return this.surveyModal.decedentAssets.vehicalDetails;
      } else if (tableName === 'Real Estate Properties') {
        return this.surveyModal.decedentAssets.realEstates;
      } else if (tableName === 'Bank Account') {
        return this.surveyModal.decedentAssets.bankDetails;
      } else if (tableName === 'Uncashed Cheque') {
        return this.surveyModal.decedentAssets.uncashedCheckDetails;
      } else if (tableName === 'Business') {
        return this.surveyModal.decedentAssets.ownBusinessDetails;
      } else if (tableName === 'Investments') {
        return this.surveyModal.decedentAssets.investmentDetails;
      } else if (tableName === 'Life Insurance Policies') {
        return this.surveyModal.decedentAssets.lifeInsurancePolicies;
      } else if (tableName === 'Personal Property') {
        return this.surveyModal.decedentAssets.valuablePersonalProperties;
      } else {
        return this.surveyModal.decedentAssets.expectedMoneyDetails;
      }
    }
  }

  validateNo(e: any): boolean {
    const charCode = e.which ? e.which : e.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
        return false
    }
    return true
  }

  mergeData(header: string[], body: any[]): void {
    const mergedData: any = [];
    header.map((item, index) => {
      Object.values(body[0]).map((value: any, i: number) => {
        if(i === index) {
          if(value === this.data[this.data.field]) {
            value = this.formatNumberWithCommas(value);
          }
          mergedData.push({ title: item, value: value })
        }
      })
    });
    this.assetData = mergedData;
  }

  formatNumberWithCommas(value: number): string {
    if (value === null || value === undefined) return '';
    return `$${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  }

  selectAction(action: 'sold' | 'transfer'): void {
    this.selectedAction = action;
  }

  getObjectValues(obj: any): any[] {
    return Object.values(obj);
  }

  async saveOpeningSurveyByFetch() {
    const teantId = localStorage.getItem('tenantId');
    this.tenantId = teantId!;
    const url = localStorage.getItem('apiGatewayUrl');
    this.apiUrl = url!;
    this.loader.setLoading(true);
      
    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json', tenantId: this.tenantId
      },
      body: JSON.stringify({
        query: SAVE_OPENING_SURVERY,
        variables: {
          parameter: this.transferSurveyModal,
        },
      })
    })
    const rsponseBody = await response.json();
    this.isDataSaved = rsponseBody.data.updateOpeningSurvey;
    if (this.isDataSaved) {
      setTimeout(() => {
        this.toastr.success('Updated Successfully!', 'Success');
        if(this.isSubmitted) {
          this.dialogRef.close({ result: true });
          this.soldForm.reset();
          this.transferForm.reset();
        }
        this.loader.setLoading(false);
        this.isSubmitted = false;
      }, 2000)
    }
  }

  onSubmit(): void {
    if (this.soldForm.invalid) {
      this.toastr.error('Please fill out all required fields before submitting. Thank you!', 'Error');
      return;
    }
    const assetToUpdate: any = this.selectedAsset[this.data.index];
    const soldTransferUserArr = [];
    const soldData = this.soldForm.value;
    soldTransferUserArr.push(soldData);
    assetToUpdate.soldTransferStatus = 'Sold';
    assetToUpdate.soldTransferUsers = soldTransferUserArr;
    assetToUpdate.soldTransferAttachments = this.attachmentList;
    this.updateOriginalAsset(assetToUpdate, this.data.index);
    this.isSubmitted = true;
  }

  updateOriginalAsset(asset: any, index: number): void {
    if (this.data.tableName && asset && index >= 0) {
      if (this.data.tableName === 'Vehicle') {
        this.surveyModal.decedentAssets.vehicalDetails[index] = asset;
      } else if (this.data.tableName === 'Real Estate Properties') {
        this.surveyModal.decedentAssets.realEstates[index] = asset;
      } else if (this.data.tableName === 'Bank Account') {
        this.surveyModal.decedentAssets.bankDetails[index] = asset;
      } else if (this.data.tableName === 'Uncashed Cheque') {
        this.surveyModal.decedentAssets.uncashedCheckDetails[index] = asset;
      } else if (this.data.tableName === 'Business') {
        this.surveyModal.decedentAssets.ownBusinessDetails[index] = asset;
      } else if (this.data.tableName === 'Investments') {
        this.surveyModal.decedentAssets.investmentDetails[index] = asset;
      } else if (this.data.tableName === 'Life Insurance Policies') {
        this.surveyModal.decedentAssets.lifeInsurancePolicies[index] = asset;
      } else if (this.data.tableName === 'Personal Property') {
        this.surveyModal.decedentAssets.valuablePersonalProperties[index] = asset;
      } else if(this.data.tableName === 'Settlement or Judgment Award') {
        this.surveyModal.decedentAssets.expectedMoneyDetails[index] = asset;
      }
      this.transferSurveyModal = this.data.surveyModal;
      this.saveOpeningSurveyByFetch();
    }
  }

  isImage(fileUrl: string): boolean {
    return fileUrl.match(/\.(jpeg|jpg|gif|png)$/i) != null;
  }

  // Determine if the file is a PDF
  isPdf(fileUrl: string): boolean {
    return fileUrl.match(/\.(pdf)$/i) != null;
  }

  closeDialog() {
    this.dialogRef.close({ result: false });
    this.soldForm.reset();
    this.transferForm.reset();
  }

  private isSupportedFile(file: File): boolean {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    return allowedMimeTypes.includes(file.type);
  }

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;

    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      this.draggingFile = event.dataTransfer.files[0];
    }
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
    this.draggingFile = null;

    if (event.dataTransfer) {
      const files = event.dataTransfer.files;
      this.selectFile(files);
    }
  }

  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
    this.draggingFile = null;
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.selectFile(input.files);
    }
  }

  selectFile(files: any) {
    this.selectedFiles = [];
    const isFileMorethanTwenty = this.attachmentList.length + files.length > 20 ? true : false;
    this.isUpload = true;
    if (this.attachmentList.length === 20 || isFileMorethanTwenty) {
        this.toast = {
            message: 'Maximum 20 files are allowed to be uploaded!!',
            title: 'Maximum Limit Reached',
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
        this.isUpload = false;
        return;
    }

    this.isMoreThan50Size = false;
    this.uploadedFiles = files;
    [...this.uploadedFiles].forEach((x: File) => {
        if (this.isSupportedFile(x)) {
            if (Number(x.size) < 52428801) {
                this.loader.setLoading(true);
                this.selectedFiles.push(x);
            }
            else {
                this.isMoreThan50Size = true;
                this.toast = {
                    message: 'Maximum 50 MB are allowed to be uploaded.!! Please again upload file ' + x.name,
                    title: 'Invalid file format',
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
                this.isUpload = false;
                return;
            }
        }
        else {
            this.toast = {
                message: 'Unsupported Format file uploaded.!! Please again upload file ' + x.name,
                title: 'Unsupported Format ',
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
            this.isUpload = false;
            return;
        }

    });

    this.upload();
  }

  upload() {
    if (this.selectedFiles && this.selectedFiles.length > 0) {
        // Upload the files
        this.uploadService.uploadFile(this.selectedFiles, this.surveyModal, this.documentName, this.documentType, this.attachmentList, this.s3BucketModel).subscribe((resp) => {
            this.attachmentList = resp;
            this.fileInput.nativeElement.value = '';

            // Add new uploads to the existing documentsArr
            this.selectedFiles.forEach((file: File) => {
                const fileName = file.name;
                // Check if the file is already in the array
                const existingFileIndex = this.documentsArr.findIndex(f => f.name === fileName);
                
                if (existingFileIndex === -1) {
                    // If the file is not already in documentsArr, add it
                    this.documentsArr.push({ name: fileName, status: 'uploading', progress: 0 });
                    this.showProgress(fileName); // Start showing progress for the new file
                }
            });

            this.loader.setLoading(false);
            setTimeout(() => {
                this.isUpload = false;
            }, 2000);
        });
    }
  }

  showProgress(name: string): void {
    const increment = 20; // Adjust this based on your actual upload logic
    const intervalDuration = 300;
    
    const uploadInterval = setInterval(() => {
        const fileIndex = this.documentsArr.findIndex(f => f.name === name);
        if (fileIndex !== -1) {
            this.documentsArr[fileIndex].progress += increment;
            if (this.documentsArr[fileIndex].progress >= 100) {
                clearInterval(uploadInterval);
                this.documentsArr[fileIndex].status = 'success';
                this.documentsArr[fileIndex].progress = 100;

                // Show success message
                setTimeout(() => {
                    this.toastr.success('Updated Successfully.', 'Success');
                    this.documentsArr[fileIndex].status = 'complete';
                }, 2000);
            }
        }
    }, intervalDuration);
  }


  // private handleFiles(files: FileList): void {
  //   this.selectedFiles.push(files);
  //   Array.from(files).forEach(file => {
  //     this.isUpload = true;
  //     if (this.isSupportedFile(file)) {
  //       if (file.size > this.MAX_FILE_SIZE_BYTES) {
  //         this.toastr.error('File size exceeds the 50MB limit. Please upload a smaller file.', 'Error');
  //         this.isUpload = false;
  //         return;
  //       }
  //       this.uploadFile(file);
  //     } else {
  //       this.isUpload = false;
  //       this.toastr.error('Invalid file type. Only JPEG, PNG, PDF, and DOCX files are allowed.', 'Error');
  //     }
  //   });
  // }

  // uploadFile(file: File): void {
  //   // Check if file is already in the uploadedFiles array
  //   const fileExists = this.uploadedFiles.some(f => f.name === file.name);
  
  //   if (fileExists) {
  //     // Optionally, handle the case where the file is already uploaded
  //     this.toastr.error('File already uploaded.', 'Error');
  //     this.isUpload = false;
  //     return;
  //   }
  //   console.log('File:', file);
  //   this.uploadService.uploadFile(this.selectedFiles, this.surveyModal, this.documentName, this.documentType, this.attachmentList, this.s3BucketModel).subscribe((resp) => {
  //     console.log('Response:', resp);
  //     const newFile = {
  //       name: file.name,
  //       status: 'uploading',
  //       progress: 0
  //     };
    
  //     this.uploadedFiles.push(newFile);
    
  //     // Simulate file upload progress
  //     const increment = 20;
  //     const intervalDuration = 500;
    
  //     const uploadInterval = setInterval(() => {
  //       const fileIndex = this.uploadedFiles.findIndex(f => f.name === file.name);
  //       if (fileIndex !== -1) {
  //         this.uploadedFiles[fileIndex].progress += increment;
  //         if (this.uploadedFiles[fileIndex].progress >= 100) {
  //           clearInterval(uploadInterval);
  //           this.uploadedFiles[fileIndex].status = 'success';
  //           this.uploadedFiles[fileIndex].progress = 100;
    
  //           setTimeout(() => {
  //             const successFileIndex = this.uploadedFiles.findIndex(f => f.name === file.name);
  //             if (successFileIndex !== -1) {
  //               this.uploadedFiles[successFileIndex].status = 'complete';
  //               this.isUpload = false;
  //             }
  //           }, 2000);
  //         }
  //       }
  //     }, intervalDuration);
  //   });
  
  // }
  

  deleteFile(file: any, index: number) {
    if (confirm("Are you sure to delete the file " + file.name)) {
      this.attachmentList.splice(index, 1);
      this.documentsArr.splice(index, 1);
      this.toastr.success('Updated Successfully.', 'Success');
    }
  }

}