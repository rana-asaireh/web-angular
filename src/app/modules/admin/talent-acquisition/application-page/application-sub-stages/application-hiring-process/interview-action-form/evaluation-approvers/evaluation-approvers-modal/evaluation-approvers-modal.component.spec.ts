import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationApproversModalComponent } from './evaluation-approvers-modal.component';

describe('EvaluationApproversModalComponent', () => {
	let component: EvaluationApproversModalComponent;
	let fixture: ComponentFixture<EvaluationApproversModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationApproversModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationApproversModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
