import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantAnalysisComponent } from './applicant-analysis.component';

describe('ApplicantAnalysisComponent', () => {
	let component: ApplicantAnalysisComponent;
	let fixture: ComponentFixture<ApplicantAnalysisComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicantAnalysisComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicantAnalysisComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
