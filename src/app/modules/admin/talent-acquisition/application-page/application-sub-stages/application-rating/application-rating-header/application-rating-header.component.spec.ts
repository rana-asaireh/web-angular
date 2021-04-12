import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationRatingHeaderComponent } from './application-rating-header.component';

describe('ApplicationRatingHeaderComponent', () => {
	let component: ApplicationRatingHeaderComponent;
	let fixture: ComponentFixture<ApplicationRatingHeaderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationRatingHeaderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationRatingHeaderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
