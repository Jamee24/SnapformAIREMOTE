/* eslint-disable @typescript-eslint/no-unused-vars */
import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploadService } from '../service/upload.service';
import { AccountingSurvey, FileModel, IAttachment, IInventorySurveyModel, IS3BucketModel, ISurveyModel } from '../model/api.interface';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { LoaderService } from '../service/loader.service';
import { UrlEncryptionService } from '../service/url-encryption.service';

@Component({
    selector: 'app-file-upload',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './file-upload.component.html',
    styleUrls: ['./file-upload.component.scss'],
})
export class FileUploadComponent implements OnInit {
    @Input() fromGuardianship: boolean = false;
    @HostListener("dragover", ['$event']) public ondDragOver(evt: any) {
        evt.preventDefault();
        evt.stopPropagation();
    }

    @HostListener("dragleave", ['$event']) public ondDragLeave(evt: any) {
        evt.preventDefault();
        evt.stopPropagation();
    }

    @HostListener("drop", ['$event']) public ondrop(evt: any) {
        evt.preventDefault();
        evt.stopPropagation();
        const files = evt.dataTransfer.files;
        this.selectFileByDropDown(evt);
    }
   
    @ViewChild('myFileInput')
    myFileInput!: { nativeElement: { value: string; }; };
    @ViewChild('fileInput') fileInput!: ElementRef;
    toast!: any;
    isMoreThan50Size: boolean;
    selectedFiles!: File[];
    uploadedFiles!: File[];
    @Input() s3BucketConfiguration = {} as IS3BucketModel;
    @Input() surveyModal = {} as ISurveyModel | IInventorySurveyModel | AccountingSurvey;
    @Output() newItemEvent = new EventEmitter<IAttachment[]>();

    @Input() format = 'image/png, image/gif, image/jpeg, .pdf, .docx,.doc, application/pdf';
    @Input() documentType = '';
    @Input() documentName = '';
    @Input() attachmentList: IAttachment[] = [];
    @Input() index = '';
    constructor(private uploadService: UploadService, private toastr: ToastrService, private loader: LoaderService, private _encrption: UrlEncryptionService) {
        this.isMoreThan50Size = false;
        this.selectedFiles = [];
        this.uploadedFiles = [];
    }
    ngOnInit(): void {
        console.log();

    }

    handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault(); // Prevent default scrolling behavior for space
            this.triggerFileInput(); // Trigger the file input click
        }
    }

    triggerFileInput() {
        this.fileInput.nativeElement.click();
    }

    selectFile(event: any) {
        this.selectedFiles = [];
        const isFileMorethanTwenty = this.attachmentList.length + event.target.files.length > 20 ? true : false;
        if (this.attachmentList.length == 20 || isFileMorethanTwenty) {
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
            return;
        }

        this.isMoreThan50Size = false;
        this.uploadedFiles = event.target.files;
        const allowedTypes = [
            // Image types
            'image/png',
            'image/jpeg',
            'image/jpg',
            'image/gif',
            
            // PDF types
            'application/pdf',
            
            // Word document types
            'application/msword', // .doc
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
            
            // Excel types
            'application/vnd.ms-excel', // .xls
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
            
            // Other document types
            'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
            'application/vnd.ms-powerpoint' // .ppt
        ];
        [...this.uploadedFiles].forEach((x: File) => {
            if (allowedTypes.includes(x.type)) {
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
            }

        });

        this.upload();
    }


    selectFileByDropDown(event: any) {
        this.selectedFiles = [];
        const isFileMorethanTwenty = this.attachmentList.length + event.dataTransfer.files.length > 20 ? true : false;
        if (this.attachmentList.length == 20 || isFileMorethanTwenty) {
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
            return;
        }

        this.isMoreThan50Size = false;
        if (event.dataTransfer.files.length > 1) {
            this.toast = {
                message: 'Maximum 1 file are allowed to be drag dropped!!',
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
        }
        const firstElement= event.dataTransfer.files[0]
        this.uploadedFiles = [];
        this.uploadedFiles.push(firstElement);

        const allowedTypes = [
            // Image types
            'image/png',
            'image/jpeg',
            'image/jpg',
            'image/gif',

            // PDF types
            'application/pdf',

            // Word document types
            'application/msword', // .doc
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx

            // Excel types
            'application/vnd.ms-excel', // .xls
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx

            // Other document types
            'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
            'application/vnd.ms-powerpoint' // .ppt
        ];
        [...this.uploadedFiles].forEach((x: File) => {
            if (allowedTypes.includes(x.type)) {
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
            }

        });

        this.upload();
    }
    upload() {
        if (this.selectedFiles != undefined && this.selectedFiles.length > 0) {
            this.uploadService.uploadFile(this.selectedFiles, this.surveyModal, this.documentName, this.documentType, this.attachmentList, this.s3BucketConfiguration).subscribe((resp) => {
                this.newItemEvent.emit(resp);
                this.loader.setLoading(false);
                this.myFileInput.nativeElement.value = '';
            });
        }
    }
    onFilesDropped($event: any) {
        console.log("");
    }

    onDragOver($event: any) { console.log(""); }
}
