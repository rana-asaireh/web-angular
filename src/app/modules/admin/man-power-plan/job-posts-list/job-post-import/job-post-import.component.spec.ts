import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostImportComponent } from './job-post-import.component';

describe('JobPostImportComponent', () => {
	let component: JobPostImportComponent;
	let fixture: ComponentFixture<JobPostImportComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostImportComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostImportComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
