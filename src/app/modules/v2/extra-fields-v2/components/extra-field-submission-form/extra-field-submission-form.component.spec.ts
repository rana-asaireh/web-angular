import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraFieldSubmissionFormComponent } from './extra-field-submission-form.component';

describe('ExtraFieldSubmissionFormComponent', () => {
	let component: ExtraFieldSubmissionFormComponent;
	let fixture: ComponentFixture<ExtraFieldSubmissionFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExtraFieldSubmissionFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExtraFieldSubmissionFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
