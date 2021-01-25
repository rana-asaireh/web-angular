import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountriesAndCitiesComponent } from './countries-and-cities.component';

describe('CountriesAndCitiesComponent', () => {
	let component: CountriesAndCitiesComponent;
	let fixture: ComponentFixture<CountriesAndCitiesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CountriesAndCitiesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CountriesAndCitiesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
