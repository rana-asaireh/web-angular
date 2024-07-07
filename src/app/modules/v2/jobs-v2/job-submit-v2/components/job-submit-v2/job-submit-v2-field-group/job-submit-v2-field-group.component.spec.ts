import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobSubmitV2FieldGroupComponent } from './job-submit-v2-field-group.component';

describe('JobSubmitV2FieldGroupComponent', () => {
	let component: JobSubmitV2FieldGroupComponent;
	let fixture: ComponentFixture<JobSubmitV2FieldGroupComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobSubmitV2FieldGroupComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobSubmitV2FieldGroupComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
