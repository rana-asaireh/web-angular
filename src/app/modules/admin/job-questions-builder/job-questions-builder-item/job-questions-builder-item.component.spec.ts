import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobQuestionsBuilderItemComponent } from './job-questions-builder-item.component';

describe('JobQuestionsBuilderItemComponent', () => {
	let component: JobQuestionsBuilderItemComponent;
	let fixture: ComponentFixture<JobQuestionsBuilderItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobQuestionsBuilderItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobQuestionsBuilderItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
