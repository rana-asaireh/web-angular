import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyBuilderThemeListComponent } from './survey-builder-theme-list.component';

describe('SurveyBuilderThemeListComponent', () => {
	let component: SurveyBuilderThemeListComponent;
	let fixture: ComponentFixture<SurveyBuilderThemeListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SurveyBuilderThemeListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SurveyBuilderThemeListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
