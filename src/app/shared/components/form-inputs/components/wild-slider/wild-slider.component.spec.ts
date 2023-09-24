import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WildSliderComponent } from './wild-slider.component';

describe('WildSliderComponent', () => {
	let component: WildSliderComponent;
	let fixture: ComponentFixture<WildSliderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [WildSliderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(WildSliderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
