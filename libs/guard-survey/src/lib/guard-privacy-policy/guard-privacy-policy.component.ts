import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GUARDIANSHIP_OPENING_SURVEY } from 'libs/survey/src/lib/graphQL/mutation';
import { GuardSurveyService } from '../guard-survey.service';

@Component({
  selector: 'app-guard-privacy-policy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './guard-privacy-policy.component.html',
  styleUrls: ['./guard-privacy-policy.component.scss'],
})
export class GuardPrivacyPolicyComponent {

  @Output() isAgree = new EventEmitter();
  guardMatterId: any;

  constructor(
    private guardSurveyService: GuardSurveyService,
  ) {}

  ngOnInit() {
    this.guardMatterId = localStorage.getItem('guardMatterId');
  }

  onAgree(): void {
    const payload = {
      documentKey: "guardianship_" + this.guardMatterId,
      isTermAndConditionAccepted: true
    }
    this.guardSurveyService.saveGuardOpeningSurvey(GUARDIANSHIP_OPENING_SURVEY, payload).subscribe({
      next: (response) => {
        if(response?.data?.updateGuardianOpeningSurvey) {
          this.isAgree.emit(true);
        }
      }, 
      error: (error) => {
        console.log('Error: ', error);
      }
    });
  }
}