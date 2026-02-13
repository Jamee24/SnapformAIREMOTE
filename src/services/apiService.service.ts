import { Injectable } from '@angular/core';
import { Configuration } from '../config/configuration';

@Injectable({
    providedIn: 'root',
})

export class ApiService {
    private MatterDetailsModelValue!: Configuration;
    
    get ConfigurationModel() {
        return this.MatterDetailsModelValue;
    }
    set ConfigurationModel(value: Configuration) {
        this.MatterDetailsModelValue = value;
    }

}