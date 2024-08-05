import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobseekerPrivacySettingsComponent } from './jobseeker-privacy-settings.component';

describe('JobseekerPrivacySettingsComponent', () => {
	let component: JobseekerPrivacySettingsComponent;
	let fixture: ComponentFixture<JobseekerPrivacySettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobseekerPrivacySettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobseekerPrivacySettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
