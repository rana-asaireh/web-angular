import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobseekerRegistrationFormListComponent } from './jobseeker-registration-form-list.component';

describe('JobseekerRegistrationFormListComponent', () => {
	let component: JobseekerRegistrationFormListComponent;
	let fixture: ComponentFixture<JobseekerRegistrationFormListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobseekerRegistrationFormListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobseekerRegistrationFormListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
