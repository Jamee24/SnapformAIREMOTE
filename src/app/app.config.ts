import { Injectable } from '@angular/core';
import { ApiService } from '../services/apiService.service';
import { Configuration } from '../config/configuration';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable()

export class AppConfig {

    private config = {};


    constructor(private _http: HttpClient, private _apiService: ApiService) {
    }


    public async load(): Promise<void> {
        const env = this.getEnvironment();
        const fileName = "assets/config/config." + env + ".json";

        try {
            const data = await firstValueFrom(this._http.get<Configuration>(fileName));
            this.config = data;
            this._apiService.ConfigurationModel = data;
            if (data?.apiGateWayUrl) {
                localStorage.setItem('apiGatewayUrl', data.apiGateWayUrl);
            }
            if (data?.environmentName) {
                localStorage.setItem('environmenrName', data.environmentName);
            }
        } catch (error) {
            console.error('AppConfig load failed for', fileName, error);
            // Rethrow so APP_INITIALIZER fails and Angular waits/aborts bootstrap as appropriate
            throw error;
        }
    }


    public getEnvironment(): string {


        switch (location.origin) {
            case 'http://localhost:5600': return 'LOCAL';
            case 'https://dev.example.com': return 'DEV';
            case 'https://qa-kps-client-survey.taazaahost.com': return 'QA';
            case 'https://client-survey.66.181.74.116.nip.io/': return 'STAGE';
            case 'https://client-survey.66.181.74.116.nip.io': return 'STAGE';

            case 'https://qa-kps-client-survey.taazaahost.com/': return 'QA';
            case 'https://survey.pkesq.com': return 'PROD';
            case 'https://survey.pkesq.com/': return 'PROD';
            case 'https://kps-stage-client-survey.taazaahost.com/': return 'STAGE';
            case 'https://kps-stage-client-survey.taazaahost.com': return 'STAGE';

            case 'https://kps-client-survey.taazaahost.com': return 'QA';
            case 'https://kps-client-survey.taazaahost.com/': return 'QA';

            case 'https://kps-preprod-client-survey.taazaahost.com/': return 'PROD';
            case 'https://kps-preprod-client-survey.taazaahost.com': return 'PROD';

            case 'https://kps-law-firm.taazaahost.com': return 'QA';
            case 'https://kps-law-firm.taazaahost.com/': return 'QA';

            case 'https://kps-stage-law-firm.taazaahost.com/': return 'STAGE';
            case 'https://kps-stage-law-firm.taazaahost.com': return 'STAGE';


            case 'https://kps-preprod-law-firm.taazaahost.com': return 'PROD';
            case 'https://kps-preprod-law-firm.taazaahost.com/': return 'PROD';


            case 'https://kps-dev-law-firm.taazaahost.com/': return 'DEV';
            case 'https://kps-dev-law-firm.taazaahost.com': return 'DEV';

            case 'https://kps-dev-client-survey.taazaahost.com/': return 'DEV';
            case 'https://kps-dev-client-survey.taazaahost.com': return 'DEV';

            case 'https://app.snapformai.com/': return 'PROD';
            case 'https://app.snapformai.com': return 'PROD';

            case 'https://survey.snapformai.com/': return 'PROD';
            case 'https://survey.snapformai.com': return 'PROD';

            default: throw Error('Unexpected base URL');
        }
    }

}