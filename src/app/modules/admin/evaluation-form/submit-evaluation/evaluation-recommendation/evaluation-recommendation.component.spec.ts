import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationRecommendationComponent } from './evaluation-recommendation.component';

describe('EvaluationRecommendationComponent', () => {
	let component: EvaluationRecommendationComponent;
	let fixture: ComponentFixture<EvaluationRecommendationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationRecommendationComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationRecommendationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
