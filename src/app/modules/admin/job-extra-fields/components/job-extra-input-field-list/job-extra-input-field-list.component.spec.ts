import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobExtraInputFieldListComponent } from './job-extra-input-field-list.component';

describe('SubmitJobExtraFieldsFormComponent', () => {
	let component: JobExtraInputFieldListComponent;
	let fixture: ComponentFixture<JobExtraInputFieldListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobExtraInputFieldListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobExtraInputFieldListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
