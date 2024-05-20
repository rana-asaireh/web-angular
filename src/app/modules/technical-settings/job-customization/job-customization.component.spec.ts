import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobCustomizationComponent } from './job-customization.component';

describe('JobCustomizationComponent', () => {
	let component: JobCustomizationComponent;
	let fixture: ComponentFixture<JobCustomizationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobCustomizationComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobCustomizationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
