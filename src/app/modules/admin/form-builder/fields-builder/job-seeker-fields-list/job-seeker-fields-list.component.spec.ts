import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobSeekerFieldsListComponent } from './job-seeker-fields-list.component';

describe('JobSeekerFieldsListComponent', () => {
	let component: JobSeekerFieldsListComponent;
	let fixture: ComponentFixture<JobSeekerFieldsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobSeekerFieldsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobSeekerFieldsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
