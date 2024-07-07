import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobSubmitV2CompositeComponent } from './job-submit-v2-composite.component';

describe('JobSubmitV2CompositeComponent', () => {
	let component: JobSubmitV2CompositeComponent;
	let fixture: ComponentFixture<JobSubmitV2CompositeComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobSubmitV2CompositeComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobSubmitV2CompositeComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
