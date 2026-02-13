import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-vechile-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './vechile-detail.component.html',
  styleUrls: ['./vechile-detail.component.scss'],
})
export class VechileDetailComponent implements OnInit {
  @Input() vehicalsData: FormArray | any = null;


  ngOnInit(): void {
    console.log('')
  }




}
