import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgxDocViewerModule } from 'ngx-doc-viewer';

@Component({
  selector: 'app-document-viewer',
  standalone: true,
  imports: [CommonModule, NgxDocViewerModule],
  templateUrl: './document-viewer.component.html',
  styleUrls: ['./document-viewer.component.scss'],
})
export class DocumentViewerComponent {
  
  currentIndex: number = 0;
  files: any = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<DocumentViewerComponent>,
  ) {}

  ngOnInit(): void {
    this.files = this.data.documents;
  }

  goToSlide(index: number) {
    this.currentIndex = index; // Update the current index
  }

  isImage(file: string): boolean {
    return /\.(jpg|jpeg|png)$/i.test(file);
  }
  
  isPDF(file: string): boolean {
    return /\.pdf$/i.test(file);
  }
  
  isExcel(file: string): boolean {
    return /\.(xlsx|xls)$/i.test(file);
  }
  
  isWord(file: string): boolean {
    return /\.(docx|doc)$/i.test(file);
  }

  next() {
    if (this.currentIndex < this.files.length - 1) {
      this.currentIndex++;
    }
  }

  prev() {
    if (this.currentIndex > 0) {
        this.currentIndex--;
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }

  downloadDocument(docUrl: string, originalName: string) {
    const link = document.createElement('a');
    link.href = docUrl;
    link.download = originalName;
    link.click();
  }
}