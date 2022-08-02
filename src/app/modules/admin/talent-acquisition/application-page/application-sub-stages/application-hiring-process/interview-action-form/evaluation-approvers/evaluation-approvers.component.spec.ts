import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationApproversComponent } from './evaluation-approvers.component';

describe('EvaluationApproversComponent', () => {
	let component: EvaluationApproversComponent;
	let fixture: ComponentFixture<EvaluationApproversComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationApproversComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationApproversComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
