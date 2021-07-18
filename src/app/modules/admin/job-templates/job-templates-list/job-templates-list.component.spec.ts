import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobTemplatesListComponent } from './job-templates-list.component';

describe('JobTemplatesListComponent', () => {
	let component: JobTemplatesListComponent;
	let fixture: ComponentFixture<JobTemplatesListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobTemplatesListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobTemplatesListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
