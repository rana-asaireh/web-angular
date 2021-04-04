import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationRatingReviewsComponent } from './application-rating-reviews.component';

describe('ApplicationRatingReviewsComponent', () => {
	let component: ApplicationRatingReviewsComponent;
	let fixture: ComponentFixture<ApplicationRatingReviewsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationRatingReviewsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationRatingReviewsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
