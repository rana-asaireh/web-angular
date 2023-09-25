import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsSliderViewerComponent } from './inviews-slider-viewer.component';

describe('InviewsSliderViewerComponent', () => {
	let component: InviewsSliderViewerComponent;
	let fixture: ComponentFixture<InviewsSliderViewerComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsSliderViewerComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsSliderViewerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
