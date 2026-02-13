/* eslint-disable @typescript-eslint/no-explicit-any */
import * as S3 from 'aws-sdk/clients/s3';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AccountingSurvey, IAttachment, IInventorySurveyModel, IS3BucketModel, ISurveyModel } from '../model/api.interface';
import { S3BuckletService } from './s3.bucket.service';
import { Observable, Observer } from 'rxjs';
import { LoaderService } from './loader.service';


@Injectable({
    providedIn: 'root'
})
export class UploadService {
    FOLDER: any;
    accessKeyId: any;
    secretAccessKey: any;
    index: number;
    urls: string;
    fileListToBeReturned: IAttachment[];
    constructor(private http: HttpClient, private _s3bucketservice: S3BuckletService, private loader: LoaderService) {
        this.index = 0;
        this.urls = "";
        this.fileListToBeReturned = [];

    }

    uploadFile(fileList: File[], surveyModel: ISurveyModel | IInventorySurveyModel | AccountingSurvey, documentName: string, documentType: string, attachmentList: IAttachment[], s3BucketModel: IS3BucketModel): Observable<IAttachment[]> {

        const indexs = [];
        for (let i = 0; i < attachmentList.length; i++) {
            const fileName = attachmentList[i].name.split('.')[0];
            const indexss = fileName.split('-');
            if (indexss.length > 0) {
                indexs.push(Number(indexss[1]));
            }
        }
        let documentNameWithCount = documentName;
        let attachmentListLength = attachmentList.length;
        if (indexs.length > 0) {
            const maxValue = Math.max(...indexs);
            attachmentListLength = maxValue;
        }
        if (attachmentList.length == 0) {
            attachmentListLength = 0;
        }
        
        this.fileListToBeReturned = [];
        this.secretAccessKey = s3BucketModel.secretAccessKey;
        this.accessKeyId = s3BucketModel.accessKeyID;
        return new Observable<IAttachment[]>((observer: Observer<IAttachment[]>) => {
            this.index = 0;
            const length = fileList.length;
            const matterId = surveyModel.documentKey?.split('_');
            const teantId = localStorage.getItem('tenantId');

            if (matterId != undefined) {
                this.creatingFolderInAWS(s3BucketModel.bucketName, matterId[1], s3BucketModel.region);
            }

            for (let i = 0; i < length; i++) {
                attachmentListLength += 1;
                const file = fileList[i];
                const contentType = file.type;
                const metadata2 = {
                    tenantId: teantId,
                    matterId: matterId != undefined ? matterId[1] : "",
                }

                const bucket = new S3(
                    {
                        region: s3BucketModel.region,
                        secretAccessKey: s3BucketModel.secretAccessKey,
                        accessKeyId: s3BucketModel.accessKeyID,
                    }
                );

                const params = {
                    Bucket: s3BucketModel.bucketName,
                    Key: metadata2.matterId + "/" + file.name,
                    Body: file,
                    ContentType: contentType,
                    metadata: metadata2
                };

                if (i > 0) {
                    if (attachmentList.length > 0) {
                        documentNameWithCount = documentName + "-" + attachmentListLength;
                    }
                    else {
                        documentNameWithCount = documentName + "-" + attachmentListLength;
                    }
                }

                else {
                    if (attachmentList.length > 0) {
                        documentNameWithCount = documentName + "-" + attachmentListLength;
                    }
                    else {
                        documentNameWithCount = documentName + "-" + attachmentListLength;
                    }
                }

                this._s3bucketservice.uploadFileToS3(params, bucket, file, documentNameWithCount, documentType, attachmentListLength.toString()).subscribe((resp) => {
                    attachmentList.push(resp);
                    if (length - 1 == i) {
                        observer.next(attachmentList);
                        observer.complete();
                    }
                });
            }
        });
    }

    creatingFolderInAWS(bucketName: string, key: string, region: string) {

        const params = {
            Bucket: bucketName,
            Key: key,
        };
        const bucket = new S3(
            {
                region: region,
                secretAccessKey: this.secretAccessKey,
                accessKeyId: this.accessKeyId,
            }
        );
        bucket.putObject(params, function (err, data) {
            if (err) {
                console.error('Error creating folder:', err);
            }
        });
    }

    downloadFile(key: string, s3BucketModel: IS3BucketModel): Promise<any> {

        const bucket = new S3(
            {
                region: 'us-east-1',
                secretAccessKey: s3BucketModel.secretAccessKey,
                accessKeyId: s3BucketModel.accessKeyID,
            }
        );

        const params = {
            Bucket: s3BucketModel.bucketName,
            Key: key,
        };
        return this._s3bucketservice.downloadFile(bucket, params);
    }
}
