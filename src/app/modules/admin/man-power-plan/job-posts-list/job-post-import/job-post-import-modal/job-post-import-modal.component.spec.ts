import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostImportModalComponent } from './job-post-import-modal.component';

describe('JobPostImportModalComponent', () => {
	let component: JobPostImportModalComponent;
	let fixture: ComponentFixture<JobPostImportModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostImportModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostImportModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
