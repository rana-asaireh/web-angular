import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HiringManagerEvaluationResultsComponent } from './hiring-manager-evaluation-results.component';

describe('HiringManagerEvaluationResultsComponent', () => {
	let component: HiringManagerEvaluationResultsComponent;
	let fixture: ComponentFixture<HiringManagerEvaluationResultsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HiringManagerEvaluationResultsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(HiringManagerEvaluationResultsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
