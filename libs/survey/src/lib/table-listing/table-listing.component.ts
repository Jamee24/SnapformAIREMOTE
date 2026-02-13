import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataDetails } from '../model/api.interface';

@Component({
  selector: 'app-table-listing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table-listing.component.html',
  styleUrls: ['./table-listing.component.scss']
})
export class TableListingComponent implements OnChanges {
  @Input() tableData!: DataDetails;
  @Output() btnClick = new EventEmitter<any>();
  @Output() documentClick = new EventEmitter<any>();
  @Input() symbolInfo: any;
  @Input() tableName!: string;
  // Dynamically inferred headers from tableBody keys
  inferredHeaders: string[] = [];

  // Called whenever tableData changes
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tableData']) {
      this.inferHeaders();
    }
  }

  formatNumberWithCommas(value: number): string {
    if (value === null || value === undefined) return '';
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // Infer headers based on tableBody keys
  private inferHeaders() {
      if (this.tableData!=undefined && this.tableData.tableBody.length > 0) {
      this.inferredHeaders = Object.keys(this.tableData.tableBody[0]);
    }
  }

  // Function to get cell data for a given row and header
  getCellData(row: any, header: string): any {
    return row[header] ? row[header] : '-';
  }

  // Determine if the file is an image
  isImage(fileUrl: string): boolean {
    return fileUrl.match(/\.(jpeg|jpg|gif|png)$/i) != null;
  }

  // Determine if the file is a PDF
  isPdf(fileUrl: string): boolean {
    return fileUrl.match(/\.(pdf)$/i) != null;
  }

  isExcel(docUrl: any): boolean {
    const extension = docUrl.split('.').pop().toLowerCase();
    return ['xls', 'xlsx', 'xlsm', 'xlsb', 'xlt', 'xltx', 'xltm'].includes(extension);
  }
  
  isWord(docUrl: any): boolean {
    const extension = docUrl.split('.').pop().toLowerCase();
    return ['doc', 'docx', 'dot', 'dotx', 'docm', 'dotm'].includes(extension);
  }  

  handleBtnClick(event: any, index: number) {
    let data = {
      index: index,
      tableData: this.tableData,
      ...this.symbolInfo,
      ...event,
      tableName: this.tableName
    }
    this.btnClick.emit(data);
  }
  
  handleDocumentClick(event: any) {
    this.documentClick.emit(event);
  }

}