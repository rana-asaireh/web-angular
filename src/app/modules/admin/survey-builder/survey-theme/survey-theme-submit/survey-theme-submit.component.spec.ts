import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyThemeSubmitComponent } from './survey-theme-submit.component';

describe('SurveyThemeSubmitComponent', () => {
	let component: SurveyThemeSubmitComponent;
	let fixture: ComponentFixture<SurveyThemeSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SurveyThemeSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SurveyThemeSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
