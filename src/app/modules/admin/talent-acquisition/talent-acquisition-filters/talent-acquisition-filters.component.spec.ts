import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TalentAcquisitionFiltersComponent } from './talent-acquisition-filters.component';

describe('TalentAcquisitionFiltersComponent', () => {
	let component: TalentAcquisitionFiltersComponent;
	let fixture: ComponentFixture<TalentAcquisitionFiltersComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TalentAcquisitionFiltersComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TalentAcquisitionFiltersComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
