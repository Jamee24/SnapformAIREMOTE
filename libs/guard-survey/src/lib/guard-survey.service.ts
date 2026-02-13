import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of, tap, BehaviorSubject } from 'rxjs';
import { ToastService } from 'src/app/services/toaster.service';

@Injectable({
  providedIn: 'root',
})
export class GuardSurveyService {
  apiGatewayUrl!: any;
  tenantId!: any;
  token!: any;
  public surveyDataSubject = new BehaviorSubject<any>(null);
  surveyData$ = this.surveyDataSubject.asObservable();
  private guardMatterByIdDataSubject = new BehaviorSubject<any>(null);
  guardMatterByIdData$ = this.guardMatterByIdDataSubject.asObservable();

  constructor(
    private http: HttpClient,
    private toastService: ToastService,
  ) {
    this.apiGatewayUrl = localStorage.getItem('apiGateWayUrl');
    this.tenantId = localStorage.getItem('tenantId');
    this.token = localStorage.getItem('token');
  }

  saveGuardOpeningSurvey(query: any, payload: any): Observable<any> {
    const body = {
      query: query,
      variables: {
        model: payload,
      }
    };
    return this.http
      .post<any>(this.apiGatewayUrl, body, {
        headers: {
          'content-type': 'application/json',
          tenantId: this.tenantId,
          Authorization: this.token,
        },
      })
      .pipe(
        catchError((error) => {
          return of(null);
        })
      );
  }

  getGuardOpeningSurveyById(query: any, id: any): Observable<any> {
    const body = {
      query: query,
      variables: {
        id: id,
      }
    };
    return this.http
      .post<any>(this.apiGatewayUrl, body, {
        headers: {
          'content-type': 'application/json',
          tenantId: this.tenantId,
          Authorization: this.token,
        },
      })
      .pipe(
        tap((response) => {
          if (response?.data?.guardianOpeningSurveyById) {
            this.surveyDataSubject.next(response.data.guardianOpeningSurveyById);
          }
        }),
        catchError((error) => {
          return of(null);
        })
      );
  }

  getGuardianshipById(query: any, id: string | null): Observable<any> {
   
    const body = {
      query: query,
      variables: {
        id: id,
        tenantId: this.tenantId
      },
    };
    return this.http.post(this.apiGatewayUrl, body, { 
      headers: {
        'content-type': 'application/json',
        tenantId: this.tenantId,
        Authorization: this.token,
      }
     }).pipe(
      catchError((error) => {
        this.toastService.error('Something went wrong', 'Error');
        return of(null);
      })
    );
  }

  getS3BucketConfig(query: any, environment: string): Observable<any> {
    const body = {
      query: query,
      variables: {
        environment: environment,
      }
    };

    return this.http
      .post<any>(this.apiGatewayUrl, body, {
        headers: {
          'content-type': 'application/json',
          tenantId: this.tenantId,
          Authorization: this.token,
        },
      })
      .pipe(
        catchError((error) => {
          this.toastService.error('Something went wrong', 'Error');
          return of(null);
        })
      );
  }

  getLocations(query: any): Observable<any> {
    const body = {
      query: query
    };
    return this.http
      .post<any>(this.apiGatewayUrl, body, {
        headers: {
          'content-type': 'application/json',
          tenantId: this.tenantId,
          Authorization: this.token,
        },
      })
      .pipe(
        catchError((error) => {
          return of(null);
        })
      );
  }

  getCourts(query: any): Observable<any> {
    const body = {
      query: query
    };
    return this.http
      .post<any>(this.apiGatewayUrl, body, {
        headers: {
          'content-type': 'application/json',
          tenantId: this.tenantId,
          Authorization: this.token,
        },
      })
      .pipe(
        catchError((error) => {
          return of(null);
        })
      );
  }

  setGuardMatterByIdData(data: any): void {
    this.guardMatterByIdDataSubject.next(data);
  }

  getGuardMatterByIdData(): Observable<any> {
    return this.guardMatterByIdData$;
  }

}