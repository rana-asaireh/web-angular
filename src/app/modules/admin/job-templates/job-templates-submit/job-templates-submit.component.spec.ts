import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobTemplatesSubmitComponent } from './job-templates-submit.component';

describe('JobTemplatesSubmitComponent', () => {
	let component: JobTemplatesSubmitComponent;
	let fixture: ComponentFixture<JobTemplatesSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobTemplatesSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobTemplatesSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
