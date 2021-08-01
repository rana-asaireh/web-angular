import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitJobQuestionGroupComponent } from './submit-job-question-group.component';

describe('SubmitJobQuestionGroupComponent', () => {
	let component: SubmitJobQuestionGroupComponent;
	let fixture: ComponentFixture<SubmitJobQuestionGroupComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitJobQuestionGroupComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitJobQuestionGroupComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
