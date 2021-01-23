import { TestBed } from '@angular/core/testing';

import { EvaluationFormsService } from './evaluation-forms.service';

describe('EvaluationFormsService', () => {
  let service: EvaluationFormsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EvaluationFormsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
