import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobSubmitV2FieldComponent } from './job-submit-v2-field.component';

describe('JobSubmitV2FieldComponent', () => {
	let component: JobSubmitV2FieldComponent;
	let fixture: ComponentFixture<JobSubmitV2FieldComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobSubmitV2FieldComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobSubmitV2FieldComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
