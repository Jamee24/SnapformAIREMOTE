import { AfterViewInit, Component } from '@angular/core';
import { LoaderService } from '@kingprobatesurvey/survey-lib';

@Component({
  selector: 'app-survey-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements AfterViewInit {
  title = 'kingprobatesurvey';
    isLoading = false;
    isDownloadingFile = false;
    isLoadingData = false;
  constructor(private loader: LoaderService) { }


  ngAfterViewInit(): void {
      this.loader.loading.subscribe((res: any) => {
          this.isLoading = res;
      });
      this.loader.isDownloading.subscribe((res: any) => {
          this.isDownloadingFile = res;
      })
      this.loader.loadingData.subscribe((res: any) => {
          this.isLoadingData = res;
      })
  }
}



