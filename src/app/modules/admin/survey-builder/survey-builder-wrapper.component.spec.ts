import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyBuilderWrapperComponent } from './survey-builder-wrapper.component';

describe('SurveyBuilderWrapperComponent', () => {
	let component: SurveyBuilderWrapperComponent;
	let fixture: ComponentFixture<SurveyBuilderWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SurveyBuilderWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SurveyBuilderWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
