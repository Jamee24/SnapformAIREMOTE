import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of, tap, BehaviorSubject } from 'rxjs';
import { ToastService } from 'src/app/services/toaster.service';

@Injectable({
    providedIn: 'root',
})
export class GuardSurveyFormService {
    //   apiGatewayUrl!: any;
    //   tenantId!: any;
    //   token!: any;
    //   public surveyDataSubject = new BehaviorSubject<any>(null);
    //   surveyData$ = this.surveyDataSubject.asObservable();
    //   private guardMatterByIdDataSubject = new BehaviorSubject<any>(null);
    //   guardMatterByIdData$ = this.guardMatterByIdDataSubject.asObservable();

    constructor(
        private http: HttpClient,
        private toastService: ToastService,
    ) {
        // this.apiGatewayUrl = localStorage.getItem('apiGateWayUrl');
        // this.tenantId = localStorage.getItem('tenantId');
        // this.token = localStorage.getItem('token');
    }


    allowNumbersWithDecimals(event: KeyboardEvent) {
        const key = event.key;
        if (!/^\d$/.test(key) && key !== '.' && key !== 'Backspace' && key !== 'Tab' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
            event.preventDefault();
        }
    }

    allowOnlyNumbers(event: KeyboardEvent) {
        const key = event.key;
        if (!/^\d$/.test(key) && key !== 'Backspace' && key !== 'Tab' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
            event.preventDefault();
        }
    }

}