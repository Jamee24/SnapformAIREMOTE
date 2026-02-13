import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GuardSurveyModule } from '@kingprobatesurvey/guard-survey';

@Component({
  selector: 'app-guard-survey-container',
  standalone: true,
  imports: [CommonModule, GuardSurveyModule],
  templateUrl: './guard-survey-container.component.html',
  styleUrls: ['./guard-survey-container.component.scss'],
})
export class GuardSurveyContainerComponent {}
