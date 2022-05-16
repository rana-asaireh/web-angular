import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecialtiesTypesComponent } from './specialties-types.component';

describe('SpecialtiesTypesComponent', () => {
	let component: SpecialtiesTypesComponent;
	let fixture: ComponentFixture<SpecialtiesTypesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SpecialtiesTypesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SpecialtiesTypesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
