import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RatingReviewFormComponent } from './rating-review-form.component';

describe('RatingReviewFormComponent', () => {
	let component: RatingReviewFormComponent;
	let fixture: ComponentFixture<RatingReviewFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RatingReviewFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RatingReviewFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
