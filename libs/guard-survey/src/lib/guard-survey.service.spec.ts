import { TestBed } from '@angular/core/testing';

import { GuardSurveyService } from './guard-survey.service';

describe('GuardSurveyService', () => {
  let service: GuardSurveyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GuardSurveyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
