import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class ZipcodeValidators {
  /**
   * Validator for zipcode fields
   * - Optional fields: only validate if value is present
   * - Required fields: validate presence and length
   */
  static zipcode(isRequired: boolean = false): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      
      if (!value || value.trim() === '') {
        // If no value and field is required, return required error
        if (isRequired) {
          return { required: true };
        }
        // If no value and field is optional, no validation error
        return null;
      }
      
      // If value exists, it must be at least 5 digits
      const trimmedValue = value.trim();
      if (!/^\d{5,6}$/.test(trimmedValue)) {
        return { zipcodeinvalid: { message: 'Zipcode must be 5 characters long.' } };
      }
      
      return null;
    };
  }
}