import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VacancySubmitFormComponent } from './vacancy-submit-form.component';

describe('VacancySubmitFormComponent', () => {
	let component: VacancySubmitFormComponent;
	let fixture: ComponentFixture<VacancySubmitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VacancySubmitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VacancySubmitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
