import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormArray, FormControl } from '@angular/forms';
import { FileUploadComponent } from 'libs/survey/src/lib/file-upload/file-upload.component';
import { AttachmentType } from 'libs/survey/src/lib/model/AttachmentType';
import { ToastService } from 'src/app/services/toaster.service';
import { GuardSurveyService } from '../guard-survey.service';
import { LoaderService } from '@kingprobatesurvey/survey-lib';
import { UploadService } from 'libs/survey/src/lib/service/upload.service';
import { IAttachment, IDownloadModel } from 'libs/survey/src/lib/model/api.interface';
import { FileViewerComponent } from 'libs/survey/src/lib/file-viewer-pop-up/file-viewer-pop-up.component';
import { MatDialog } from '@angular/material/dialog';
import { GUARDIANSHIP_OPENING_SURVEY } from 'libs/survey/src/lib/graphQL/mutation';

@Component({
  selector: 'guard-debts-ward',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FileUploadComponent],
  templateUrl: './guard-debts-ward.component.html',
  styleUrls: ['./guard-debts-ward.component.scss'],
})
export class GuardDebtsWardComponent {
  debtsForm: FormGroup;
  @Input() s3BucketModel: any;
  @Output() backEvent = new EventEmitter<string>();
  GuardianDebtsOfWard = AttachmentType.GuardianDebtsOfWard
  guardMatterId: any;
  guardMatterData: any;
  surveyData: any;

  constructor(
    private guardSurveyService: GuardSurveyService,
    private toaster: ToastService,
    private loader: LoaderService,
    private _uploadService: UploadService,
    private dialog: MatDialog,
  ) {
    this.debtsForm = new FormGroup({
      debtOfWards: new FormArray([this.createDebtGroup()]),
    });
    this.guardMatterId = localStorage.getItem('guardMatterId');
  }

  ngOnInit() {
    this.guardSurveyService.surveyDataSubject.subscribe((surveyData) => {
      this.surveyData = surveyData;
      if(this.surveyData){
        this.surveyData.documentKey = "guardianship_" + this.guardMatterId;
      }
    })
    this.guardSurveyService.guardMatterByIdData$.subscribe((data) => {
      if (data) {
        this.guardMatterData = data;
        this.guardSurveyService.surveyData$.subscribe((data) => {
          if (data.debtOfWardModel) {
            this.updateDebtsForm(data.debtOfWardModel);
          }
        });
      } else {
        this.toaster.error('Something went wrong', 'Error');
      }
    });
  }

  updateDebtsForm(data: any): void {
    this.debtsForm.patchValue({
      debtOfWards: data?.debtOfWards || []
    });

    this.updateFormArray(this.debtOfWards, data?.debtOfWards || [], () => {
      const group = this.createDebtGroup();
      if (data?.debtAttachments) {
        const attachmentsArray = group.get('debtAttachments') as FormArray;
        data.debtAttachments.forEach((attachment: any) => {
          attachmentsArray.push(new FormControl(attachment));
        });
      }
      return group;
    });
  }

  updateFormArray(formArray: FormArray, dataArray: any[], createGroupFn: () => FormGroup): void {
    formArray.clear();
    dataArray.forEach((data) => {
      const group = createGroupFn();
      group.patchValue(data);

      if (data?.debtAttachments) {
        const attachmentsArray = group.get('debtAttachments') as FormArray;
        data.debtAttachments.forEach((attachment: any) => {
          attachmentsArray.push(new FormControl(attachment));
        });
        group.get('debtAttachments')?.setValue(attachmentsArray.value); // Set attachmentsArray to debtAttachments
      }

      formArray.push(group);
    });
  }

  createDebtGroup(): FormGroup {
    return new FormGroup({
      debtType: new FormControl(''),
      debtAmount: new FormControl(''),
      debtDescription: new FormControl(''),
      debtAttachments: new FormArray([]), // Initialize as FormArray
    });
  }

  get debtOfWards(): FormArray {
    return this.debtsForm.get('debtOfWards') as FormArray;
  }

  addDebt(): void {
    this.debtOfWards.push(this.createDebtGroup());
  }

  removeDebt(index: number): void {
    this.debtOfWards.removeAt(index);
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const key = event.key;
    if (!/^\d$/.test(key) && key !== 'Backspace' && key !== 'Tab' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
      event.preventDefault();
    }
  }

  formatAmount(controlName: string, index: number): void {
    const control = this.debtOfWards.at(index).get(controlName);
    if (control) {
      let value = control.value;
      if (value) {
        value = parseFloat(value.replace(/,/g, '')).toFixed(2); // Remove commas, parse as float, and fix to 2 decimals
        control.setValue(new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value))); // Format with commas
      }
    }
  }

  getDocumentName(fileName: string) {
    return this.guardMatterData?.matterName + "_" + fileName;
  }

  addDocuments(newItem: any[], index: number): void {
    const attachmentsArray = this.debtOfWards.at(index).get('debtAttachments') as FormArray;
    const existing: any[] = attachmentsArray.value || [];
    if (Array.isArray(newItem)) {
      newItem.forEach((item: any) => {
        if (item && !existing.some((e: any) => e && e.eTag === item.eTag)) {
          attachmentsArray.push(new FormControl(item));
        }
      });
    }
  }

  getDebtAttachments(index: number): FormArray {
    return this.debtOfWards.at(index).get('debtAttachments') as FormArray;
  }

  deleteFile(fileIndex: number, fileName: string, assetIndex: number): void {
    if (confirm("Are you sure to delete the file " + fileName)) {
      const attachmentsArray = this.debtOfWards.at(assetIndex).get('debtAttachments') as FormArray;
      attachmentsArray.removeAt(fileIndex); // Remove the file at the specified index
      this.debtOfWards.at(assetIndex).get('debtAttachments')?.setValue(attachmentsArray.value); // Update the debtAttachments field
    }
  }

  downloadFile(key: string, fileName: string) {
    this.loader.setFileLoading(true);
    this._uploadService.downloadFile(key, this.s3BucketModel).then(response => {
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
    dialogRef.afterClosed().subscribe((result: any) => {
      if (!result) {
        window.self.close();
      }
    })
  }

  onSubmit(): void {
    if (this.debtsForm.valid) {
      this.saveDebtsOfWards();
    }
  }

  saveDebtsOfWards() {
    const payload = {
      ...this.surveyData,
      documentKey: "guardianship_" + this.guardMatterId,
      debtOfWardModel: this.debtsForm.value,
    };
    this.onOpeningSurveyUpdate(payload);
  }

  onOpeningSurveyUpdate(payload: any) {
    this.guardSurveyService.saveGuardOpeningSurvey(GUARDIANSHIP_OPENING_SURVEY, payload).subscribe({
      next: (response) => {
        if (response?.data?.updateGuardianOpeningSurvey) {
          this.guardSurveyService.surveyDataSubject.next(payload);
          this.toaster.success('Survey saved successfully', 'Success');
        } else {
          this.toaster.error('Failed to save survey', 'Error');
        }
      },
      error: () => {
        this.toaster.error('Failed to save survey', 'Error');
      },
    });
  }

  onBack() {
    this.backEvent.emit('fromDebtsOfWard');
  }
}