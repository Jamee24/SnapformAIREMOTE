/* eslint-disable @typescript-eslint/no-empty-function */
import { Injectable } from '@angular/core';


@Injectable({
    providedIn: 'root'
})


export class SurveyService {
    constructor() {}

    private MatterDetailsModelValue!: questionAttempted;
    get MatterModel() {
        return this.MatterDetailsModelValue;
    }
    set MatterModel(value: questionAttempted) {
        this.MatterDetailsModelValue = value;
    }
}

export class questionAttempted {
    constructor() {
        this.descentAssetQuestionAttempted = 0;
        this.descentHeirQuestionAttempted = 0;
        this.descentAdditionalAssetQuestionAttempted = 0;
        this.descentAdditionalDebtQuestionAttempted = 0;
    }
    descentAssetQuestionAttempted: number;
    descentHeirQuestionAttempted: number;
    descentAdditionalAssetQuestionAttempted: number;
    descentAdditionalDebtQuestionAttempted: number;
}