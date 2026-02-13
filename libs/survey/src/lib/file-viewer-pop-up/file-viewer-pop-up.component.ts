import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { LoaderService } from '../service/loader.service';
import { UploadService } from '../service/upload.service';
import { NgxPrintModule } from 'ngx-print';
import { IS3BucketModel } from '../model/api.interface';
import { UrlEncryptionService } from '../service/url-encryption.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
@Component({
    selector: 'app-file-viewer-pop-up',
    standalone: true,
    imports: [CommonModule, MatDialogModule, NgxDocViewerModule, NgxPrintModule],
    templateUrl: './file-viewer-pop-up.component.html',
    styleUrls: ['./file-viewer-pop-up.component.scss'],
})
export class FileViewerComponent implements OnInit {
    htmlData: SafeHtml
    isImage: boolean;
    s3BucketConfiguration = {} as IS3BucketModel;
    constructor(@Inject(MAT_DIALOG_DATA) public attachment: any, private loader: LoaderService, private _uploadService: UploadService, private _encrption: UrlEncryptionService, private sanitizer: DomSanitizer) {
        this.isImage = false;
        const url = "https://docs.google.com/gview?url=" + this.attachment.downloadModel.file.docUrl + "&embedded=true";
        this.htmlData = sanitizer.bypassSecurityTrustResourceUrl(url);
    }
    ngOnInit(): void {
        const imageExtension = this.attachment.downloadModel.file.docExtension.split('/');
        if (imageExtension[1] == "png" || imageExtension[1] == "jpg" || imageExtension[1] == "jpeg") {
            this.isImage = true;
        }
        else {
            this.isImage = false;
        }
    }

    close() {
        if (window != null && window.top != null) {
            console.log();
        }
        //window.close();
    }

    downloadFile(key: string, fileName: string) {
        if (!key) {
            const link = document.createElement('a');
            link.href = this.attachment.downloadModel.file.docUrl;
            link.download = fileName;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            return;
        }

        this._uploadService.downloadFile(key, this.attachment.downloadModel.s3BucketModel).then(response => {

            const uint8Array = response.Body;
            const blob = new Blob([uint8Array]);
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(blob);
            downloadLink.download = fileName;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            this.loader.setFileLoading(false);
        })
            .catch(error => {
                console.error('Error downloading file:', error);
                this.loader.setFileLoading(false);
            });;
    }
}

