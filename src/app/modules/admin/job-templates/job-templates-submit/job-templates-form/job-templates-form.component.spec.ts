import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobTemplatesFormComponent } from './job-templates-form.component';

describe('JobTemplatesFormComponent', () => {
	let component: JobTemplatesFormComponent;
	let fixture: ComponentFixture<JobTemplatesFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobTemplatesFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobTemplatesFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
