import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationFormThemeListComponent } from './evaluation-form-theme-list.component';

describe('EvaluationFormThemeListComponent', () => {
	let component: EvaluationFormThemeListComponent;
	let fixture: ComponentFixture<EvaluationFormThemeListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationFormThemeListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationFormThemeListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
