import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appNumberFormat]',
  standalone: true 
})
export class NumberFormatDirective {
  @HostListener('blur', ['$event.target'])
  onBlur(input: HTMLInputElement) {
    const value = parseFloat(input.value.replace(/,/g, ''));
    if (!isNaN(value)) {
      input.value = value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    }
  }
}
