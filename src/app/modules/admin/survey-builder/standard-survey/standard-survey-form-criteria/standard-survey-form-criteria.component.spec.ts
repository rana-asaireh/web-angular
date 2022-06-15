import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardSurveyFormCriteriaComponent } from './standard-survey-form-criteria.component';

describe('StandardSurveyFormCriteriaComponent', () => {
	let component: StandardSurveyFormCriteriaComponent;
	let fixture: ComponentFixture<StandardSurveyFormCriteriaComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardSurveyFormCriteriaComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StandardSurveyFormCriteriaComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
