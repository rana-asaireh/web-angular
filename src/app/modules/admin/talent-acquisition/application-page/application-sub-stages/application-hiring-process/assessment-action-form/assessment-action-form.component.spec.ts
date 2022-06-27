import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssessmentActionFormComponent } from './assessment-action-form.component';

describe('AssessmentActionFormComponent', () => {
	let component: AssessmentActionFormComponent;
	let fixture: ComponentFixture<AssessmentActionFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AssessmentActionFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AssessmentActionFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
