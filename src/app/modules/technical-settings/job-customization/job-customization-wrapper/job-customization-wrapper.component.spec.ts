import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobCustomizationWrapperComponent } from './job-customization-wrapper.component';

describe('JobCustomizationWrapperComponent', () => {
	let component: JobCustomizationWrapperComponent;
	let fixture: ComponentFixture<JobCustomizationWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobCustomizationWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobCustomizationWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
