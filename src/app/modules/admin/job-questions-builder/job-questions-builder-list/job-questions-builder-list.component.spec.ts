import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobQuestionsBuilderListComponent } from './job-questions-builder-list.component';

describe('JobQuestionsBuilderListComponent', () => {
	let component: JobQuestionsBuilderListComponent;
	let fixture: ComponentFixture<JobQuestionsBuilderListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobQuestionsBuilderListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobQuestionsBuilderListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
