/* eslint-disable @typescript-eslint/no-explicit-any */
import * as S3 from 'aws-sdk/clients/s3';
import { Injectable } from '@angular/core';
import { FileModel, IAttachment } from '../model/api.interface';
import { Observable, Observer } from "rxjs";
import { AttachmentType } from '../model/AttachmentType';


@Injectable({ providedIn: 'root' })
export class S3BuckletService {

    uploadFileToS3(params: S3.PutObjectRequest, bucket: S3, file: File, documentName: string, documentType?: string, fileId?: string): Observable<IAttachment> {

        return new Observable<IAttachment>((observer: Observer<IAttachment>) => {

            const fileListToBeReturnedLocal = new IAttachment();

            bucket.upload(params, (err: any, data: S3.ManagedUpload.SendData) => {

                if (err) {
                    observer.error(err);
                } else {
                    const extension = file.type.split('/');
                    fileListToBeReturnedLocal.key = data.Key; // Use 'Key' instead of 'Name'
                    if (extension[1] == 'vnd.openxmlformats-officedocument.wordprocessingml.document') {
                        extension[1] = "docx";
                    }
                    else if (extension[1] == 'vnd.ms-excel') {
                        extension[1] = "xls";
                    }
                    fileListToBeReturnedLocal.name = documentName + "." + extension[1]; // Use 'Key' instead of 'Name'
                    fileListToBeReturnedLocal.eTag = data.ETag; // Use 'ETag' instead of 'Etag'
                    fileListToBeReturnedLocal.docExtension = file.type;
                    fileListToBeReturnedLocal.docUrl = data.Location;
                    fileListToBeReturnedLocal.originalName = file.name;
                    fileListToBeReturnedLocal.uploadType = documentType;
                    fileListToBeReturnedLocal.uploadedOn = new Date().toDateString();
                    fileListToBeReturnedLocal.size = file.size.toString();
                    fileListToBeReturnedLocal.id = fileId || "0";
                    observer.next(fileListToBeReturnedLocal);
                    observer.complete();
                }
            });

        });
    }

    downloadFile(bucket: S3, params: S3.PutObjectRequest): Promise<any> {
        return bucket.getObject(params).promise();
    }
}
