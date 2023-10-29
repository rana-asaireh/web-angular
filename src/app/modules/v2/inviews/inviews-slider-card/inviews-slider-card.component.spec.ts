import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsSliderCardComponent } from './inviews-slider-card.component';

describe('InviewsSliderCardComponent', () => {
	let component: InviewsSliderCardComponent;
	let fixture: ComponentFixture<InviewsSliderCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsSliderCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsSliderCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
