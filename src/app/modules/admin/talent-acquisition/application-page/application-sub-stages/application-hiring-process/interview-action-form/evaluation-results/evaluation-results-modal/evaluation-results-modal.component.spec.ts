import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationResultsModalComponent } from './evaluation-results-modal.component';

describe('EvaluationResultsModalComponent', () => {
	let component: EvaluationResultsModalComponent;
	let fixture: ComponentFixture<EvaluationResultsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationResultsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationResultsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
