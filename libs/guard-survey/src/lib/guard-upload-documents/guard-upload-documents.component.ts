import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent } from 'libs/survey/src/lib/file-upload/file-upload.component';
import { AttachmentType } from 'libs/survey/src/lib/model/AttachmentType';
import { GuardSurveyService } from '../guard-survey.service';
import { ToastService } from 'src/app/services/toaster.service';
import { LoaderService } from '@kingprobatesurvey/survey-lib';
import { UploadService } from 'libs/survey/src/lib/service/upload.service';
import { MatDialog } from '@angular/material/dialog';
import { FormGroup, FormArray, FormControl } from '@angular/forms';
import { GUARDIANSHIP_OPENING_SURVEY } from 'libs/survey/src/lib/graphQL/mutation';
import { IAttachment, IDownloadModel } from 'libs/survey/src/lib/model/api.interface';
import { FileViewerComponent } from 'libs/survey/src/lib/file-viewer-pop-up/file-viewer-pop-up.component';

@Component({
  selector: 'guard-upload-documents',
  standalone: true,
  imports: [CommonModule, FileUploadComponent],
  templateUrl: './guard-upload-documents.component.html',
  styleUrls: ['./guard-upload-documents.component.scss'],
})
export class GuardUploadDocumentsComponent {
  uploadDocumentsForm: FormGroup;
  @Input() s3BucketModel: any;
  guardMatterId: any;
  guardMatterData: any;
  surveyData: any;
  GuardianExpertEvalutiondDoc = AttachmentType.GuardianExpertEvalutiondDoc
  GuardianBirthCertificateDoc = AttachmentType.GuardianBirthCertificateDoc
  GuardianLegalNominatingDoc = AttachmentType.GuardianLegalNominatingDoc
  GuardianVehicalTitleDoc = AttachmentType.GuardianVehicalTitleDoc
  GuardianBillCopyDoc = AttachmentType.GuardianBillCopyDoc
  GuardianBusinessAgreementDoc = AttachmentType.GuardianBusinessAgreementDoc
  GuardianPersonalAppraisalDoc = AttachmentType.GuardianPersonalAppraisalDoc
  GuardianInsurancePolicyDoc = AttachmentType.GuardianInsurancePolicyDoc
  GuardianCourtJudgementDoc = AttachmentType.GuardianCourtJudgementDoc
  GuardianBankStatementDoc = AttachmentType.GuardianBankStatementDoc
  GuardianRetirementAccountDoc = AttachmentType.GuardianRetirementAccountDoc
  GuardianInvestmentAccountDoc = AttachmentType.GuardianInvestmentAccountDoc
  @Output() backEvent = new EventEmitter<string>();

  constructor(
    private guardSurveyService: GuardSurveyService,
    private toaster: ToastService,
    private loader: LoaderService,
    private _uploadService: UploadService,
    private dialog: MatDialog,
  ) {
    this.uploadDocumentsForm = new FormGroup({
      expertEvalutiondDoc: new FormArray([]),
      birthCertificateDoc: new FormArray([]),
      legalNominatingDoc: new FormArray([]),
      vehicalTitleDoc: new FormArray([]),
      billCopyDoc: new FormArray([]),
      businessAgreementDoc: new FormArray([]),
      personalAppraisalDoc: new FormArray([]),
      insurancePolicyDoc: new FormArray([]),
      courtJudgementDoc: new FormArray([]),
      bankStatementDoc: new FormArray([]),
      retirementAccountDoc: new FormArray([]),
      investmentAccountDoc: new FormArray([]),
    });
    this.guardMatterId = localStorage.getItem('guardMatterId');
  }

  ngOnInit() {
    this.guardSurveyService.surveyDataSubject.subscribe((surveyData) => {
      this.surveyData = surveyData;
      if (this.surveyData) {
        this.surveyData.documentKey = "guardianship_" + this.guardMatterId;
      }
    })
    this.guardSurveyService.guardMatterByIdData$.subscribe((data) => {
      if (data) {
        this.guardMatterData = data;
        this.guardSurveyService.surveyData$.subscribe((data) => {
          if (data.guardianDocument) {
            this.updateUploadDocumentsForm(data.guardianDocument);
          }
        });
      } else {
        this.toaster.error('Something went wrong', 'Error');
      }
    });
  }

  updateUploadDocumentsForm(data: any): void {
    this.uploadDocumentsForm.patchValue({
      expertEvalutiondDoc: data?.expertEvalutiondDoc || [],
      birthCertificateDoc: data?.birthCertificateDoc || [],
      legalNominatingDoc: data?.legalNominatingDoc || [],
      vehicalTitleDoc: data?.vehicalTitleDoc || [],
      billCopyDoc: data?.billCopyDoc || [],
      businessAgreementDoc: data?.businessAgreementDoc || [],
      personalAppraisalDoc: data?.personalAppraisalDoc || [],
      insurancePolicyDoc: data?.insurancePolicyDoc || [],
      courtJudgementDoc: data?.courtJudgementDoc || [],
      bankStatementDoc: data?.bankStatementDoc || [],
      retirementAccountDoc: data?.retirementAccountDoc || [],
      investmentAccountDoc: data?.investmentAccountDoc || []
    });
  }

  getDocumentName(fileName: string) {
    return this.guardMatterData?.matterName + "_" + fileName;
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
    if (this.uploadDocumentsForm.valid) {
      this.saveUploadDocuments();
    }
  }

  saveUploadDocuments() {
    const payload = {
      ...this.surveyData,
      documentKey: "guardianship_" + this.guardMatterId,
      guardianDocument: this.uploadDocumentsForm.value,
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
    this.backEvent.emit('fromUploadDocument');
  }

  // Add documents to any FormArray in uploadDocumentsForm
  addDocuments(newItems: any[], formArrayName: string): void {
    const formArray = this.uploadDocumentsForm.get(formArrayName) as FormArray;
    const existing: any[] = formArray.value || [];
    if (Array.isArray(newItems)) {
      newItems.forEach((item: any) => {
        if (item && !existing.some((e: any) => e && e.eTag === item.eTag)) {
          formArray.push(new FormControl(item));
        }
      });
    }
    console.log('uploadDocumentsForm:', this.uploadDocumentsForm);

  }

  deleteFile(fileIndex: number, fileName: string, formArray: string): void {
    if (confirm("Are you sure to delete the file " + fileName)) {
      const attachmentsArray = this.uploadDocumentsForm.get(formArray) as FormArray;
      attachmentsArray.removeAt(fileIndex);
      attachmentsArray.setValue(attachmentsArray.value); // Update the FormArray value
    }
  }
}