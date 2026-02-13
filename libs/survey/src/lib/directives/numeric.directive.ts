import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appNumeric]',
  standalone: true
})
export class NumericDirective {
  @Input() decimals = 0;

  constructor(private el: ElementRef) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const input = this.el.nativeElement as HTMLInputElement;
    const key = event.key;

    // Allow control keys: backspace, delete, tab, arrow keys, home, end
    if (this.isControlKey(key)) {
      return;
    }

    // Allow numbers
    if (/^\d$/.test(key)) {
      // If decimals are allowed, check decimal places
      if (this.decimals > 0 && input.value.includes('.')) {
        const decimalIndex = input.value.indexOf('.');
        const afterDecimal = input.value.substring(decimalIndex + 1);
        
        // If cursor is after decimal and we already have max decimal places
        if (input.selectionStart !== null && input.selectionStart > decimalIndex && 
            afterDecimal.length >= this.decimals && input.selectionStart === input.selectionEnd) {
          event.preventDefault();
          return;
        }
      }
      return;
    }

    // Allow decimal point only if decimals > 0 and no existing decimal
    if (key === '.' && this.decimals > 0 && !input.value.includes('.')) {
      return;
    }

    // Block all other keys
    event.preventDefault();
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const input = this.el.nativeElement as HTMLInputElement;
    const pastedText = event.clipboardData?.getData('text') || '';
    
    if (this.isValidNumericInput(pastedText)) {
      const currentValue = input.value;
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      
      // Replace selected text with pasted text
      const newValue = currentValue.substring(0, start) + pastedText + currentValue.substring(end);
      
      if (this.isValidNumericInput(newValue)) {
        input.value = newValue;
        
        // Trigger input event to update form control
        const inputEvent = new Event('input', { bubbles: true });
        input.dispatchEvent(inputEvent);
        
        // Set cursor position after pasted text
        const newCursorPos = start + pastedText.length;
        setTimeout(() => {
          input.setSelectionRange(newCursorPos, newCursorPos);
        });
      }
    }
  }

  private isControlKey(key: string): boolean {
    const controlKeys = [
      'Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 
      'ArrowUp', 'ArrowDown', 'Home', 'End'
    ];
    return controlKeys.includes(key);
  }

  private isValidNumericInput(value: string): boolean {
    if (!value) return true;
    
    // Check if it's a valid number format
    const numericRegex = this.decimals > 0 
      ? new RegExp(`^\\d*(\\.\\d{0,${this.decimals}})?$`)
      : /^\d*$/;
    
    return numericRegex.test(value);
  }
}