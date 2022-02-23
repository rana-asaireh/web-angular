import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobQuestionnaireFilterModalComponent } from './job-questionnaire-filter-modal.component';

describe('JobQuestionnaireFilterModalComponent', () => {
	let component: JobQuestionnaireFilterModalComponent;
	let fixture: ComponentFixture<JobQuestionnaireFilterModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobQuestionnaireFilterModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobQuestionnaireFilterModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
