import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecialtiesLevelsComponent } from './specialties-levels.component';

describe('SpecialtiesLevelsComponent', () => {
	let component: SpecialtiesLevelsComponent;
	let fixture: ComponentFixture<SpecialtiesLevelsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SpecialtiesLevelsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SpecialtiesLevelsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
