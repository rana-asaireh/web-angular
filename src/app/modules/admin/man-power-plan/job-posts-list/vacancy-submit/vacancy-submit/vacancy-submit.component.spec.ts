import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VacancySubmitComponent } from './vacancy-submit.component';

describe('VacancySubmitComponent', () => {
	let component: VacancySubmitComponent;
	let fixture: ComponentFixture<VacancySubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VacancySubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VacancySubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
