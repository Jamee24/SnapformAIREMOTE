import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LoaderService {

    private userLoader$ = new BehaviorSubject<boolean>(false);
    private userFileLoader$ = new BehaviorSubject<boolean>(false);
    private userLoaderData$ = new BehaviorSubject<boolean>(false);
    loading = this.userLoader$.asObservable();
    isDownloading = this.userFileLoader$.asObservable();
    loadingData = this.userLoaderData$.asObservable();

    setLoading(data: any) {
        this.userLoader$.next(data);
    }
    setFileLoading(data: any) {
        this.userFileLoader$.next(data);
    }
    setLoadingData(data: any) {
        this.userLoaderData$.next(data);
    }
}
