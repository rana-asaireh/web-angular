import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationFormThemeSubmitComponent } from './evaluation-form-theme-submit.component';

describe('EvaluationFormThemeSubmitComponent', () => {
	let component: EvaluationFormThemeSubmitComponent;
	let fixture: ComponentFixture<EvaluationFormThemeSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationFormThemeSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationFormThemeSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
