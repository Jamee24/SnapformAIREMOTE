import { Injectable } from '@angular/core';
import { ToastrService, IndividualConfig } from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  defaultDuration = 2500; // Default duration in milliseconds

  constructor(private toastr: ToastrService) {}

  success(message: string, title?: string, duration?: number) {
    this.toastr.success(message, title || '', {
      timeOut: duration || this.defaultDuration,
      closeButton: true
    });
  }

  error(message: string, title?: string, duration?: number) {
    this.toastr.error(message, title || '', {
      timeOut: duration || this.defaultDuration,
      closeButton: true
    });
  }

  info(message: string, title?: string, duration?: number) {
    this.toastr.info(message, title || '', {
      timeOut: duration || this.defaultDuration,
      closeButton: true
    });
  }

  warning(message: string, title?: string, duration?: number) {
    this.toastr.warning(message, title || '', {
      timeOut: duration || this.defaultDuration,
      closeButton: true
    });
  }

  customToast(message: string, title: string, config: Partial<IndividualConfig> = {}) {
    const defaultConfig: Partial<IndividualConfig> = {
      timeOut: this.defaultDuration,
      closeButton: true,
      positionClass: 'toast-top-right',
      toastClass: 'toast-icon'
    };
    const finalConfig = { ...defaultConfig, ...config };
    this.toastr.show(message, title, finalConfig);
  }
}