import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyJobAssessmentStageComponent } from './my-job-assessment-stage.component';

describe('MyJobAssessmentStageComponent', () => {
	let component: MyJobAssessmentStageComponent;
	let fixture: ComponentFixture<MyJobAssessmentStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MyJobAssessmentStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MyJobAssessmentStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
