import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-dropdown',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './form-dropdown.component.html',
  styleUrls: ['./form-dropdown.component.scss'],
})
export class FormDropdownComponent {
  @Input() model: string | undefined = '';
  @Input() placeholder = '';
  @Input() name = '';
  @Input() data: any = [];
  @Output() emitDataChange = new EventEmitter<string>();


  selectValueChange(value: string): void {
    this.emitDataChange.emit(value);
  }
}
