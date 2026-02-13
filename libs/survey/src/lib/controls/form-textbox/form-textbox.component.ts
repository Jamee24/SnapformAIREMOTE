import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-textbox',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './form-textbox.component.html',
  styleUrls: ['./form-textbox.component.scss'],
})
export class FormTextboxComponent {

  @Output() emitDataChange = new EventEmitter<string>();
  @Input() model: string | undefined = '';
  @Input() placeholder = '';
  @Input() name = '';


  dataChanged(value: string): void {
    this.emitDataChange.emit(value);
  }
}
