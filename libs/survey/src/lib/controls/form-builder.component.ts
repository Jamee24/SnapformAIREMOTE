import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ControlsType } from '../model/constant.config';
import { FormTextboxComponent } from './form-textbox/form-textbox.component';
import { FormDropdownComponent } from './form-dropdown/form-dropdown.component';

@Component({
  selector: 'app-form-builder',
  templateUrl: './form-builder.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, FormTextboxComponent, FormDropdownComponent],
  styleUrls: [],
})
export class FormBuilderComponent {

  @Input() model: string | undefined = '';
  @Input() placeholder = '';
  @Input() name = '';
  @Input() label = '';
  @Input() inputTypeId = ControlsType.InputText;
  @Input() selectDropdownCollection: any = [];
  @Output() emitDataChange = new EventEmitter<any>();
  public controlTypeId = ControlsType;

  textValueChange(value: string): void {
    this.emitDataChange.emit(value);
  }
}

