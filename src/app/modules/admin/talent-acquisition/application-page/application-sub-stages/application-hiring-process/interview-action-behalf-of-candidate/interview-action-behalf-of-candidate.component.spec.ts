import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewActionBehalfOfCandidateComponent } from './interview-action-behalf-of-candidate.component';

describe('InterviewActionBehalfOfCandidateComponent', () => {
	let component: InterviewActionBehalfOfCandidateComponent;
	let fixture: ComponentFixture<InterviewActionBehalfOfCandidateComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewActionBehalfOfCandidateComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewActionBehalfOfCandidateComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
