import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-opening-survey',
    templateUrl: './opening-survey.component.html',
    styleUrls: ['./opening-survey.component.scss'],
})
export class OpeningSurveyComponent implements OnInit {

    matterId: string;
    tenantId: string;
    surveyId: string;
    public surveyTypeId = 'opening';

    constructor(private activatedRoute: ActivatedRoute) {
        this.matterId = '';
        this.tenantId = '';
        this.surveyId = '';
    }

    ngOnInit(): void {
        this.activatedRoute.paramMap.subscribe(paramMap => {
            if (paramMap) {
                this.matterId = paramMap.get('matterId') ?? "";
                this.tenantId = paramMap.get('tenantId') ?? "";
                this.surveyId = paramMap.get('surveyId') ?? "";
                if (this.tenantId != null)
                    localStorage.setItem('tenantId', this.tenantId.toString());
                if (this.surveyId != null)
                    localStorage.setItem('surveyId', this.surveyId.toString());

            }
        });
    }
}
