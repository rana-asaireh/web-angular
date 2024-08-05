import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardsWithPercentagesComponent } from './cards-with-percentages.component';

describe('CardsWithPercentagesComponent', () => {
	let component: CardsWithPercentagesComponent;
	let fixture: ComponentFixture<CardsWithPercentagesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CardsWithPercentagesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CardsWithPercentagesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
