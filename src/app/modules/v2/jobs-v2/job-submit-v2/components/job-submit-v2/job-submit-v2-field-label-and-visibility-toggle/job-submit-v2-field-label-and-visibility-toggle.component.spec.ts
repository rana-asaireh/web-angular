import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobSubmitV2FieldLabelAndVisibilityToggleComponent } from './job-submit-v2-field-label-and-visibility-toggle.component';

describe('JobSubmitV2FieldLabelAndVisibilityToggleComponent', () => {
	let component: JobSubmitV2FieldLabelAndVisibilityToggleComponent;
	let fixture: ComponentFixture<JobSubmitV2FieldLabelAndVisibilityToggleComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobSubmitV2FieldLabelAndVisibilityToggleComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobSubmitV2FieldLabelAndVisibilityToggleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
