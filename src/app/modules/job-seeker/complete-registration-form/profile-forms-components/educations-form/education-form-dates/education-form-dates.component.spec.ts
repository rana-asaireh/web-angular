import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EducationFormDatesComponent } from './education-form-dates.component';

describe('EducationFormDatesComponent', () => {
	let component: EducationFormDatesComponent;
	let fixture: ComponentFixture<EducationFormDatesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EducationFormDatesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EducationFormDatesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
