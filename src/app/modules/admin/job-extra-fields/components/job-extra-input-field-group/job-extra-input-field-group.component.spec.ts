import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobExtraInputFieldGroupComponent } from './job-extra-input-field-group.component';

describe('SubmitJobExtraFieldsFormComponent', () => {
	let component: JobExtraInputFieldGroupComponent;
	let fixture: ComponentFixture<JobExtraInputFieldGroupComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobExtraInputFieldGroupComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobExtraInputFieldGroupComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
