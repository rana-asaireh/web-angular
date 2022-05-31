import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardSurveyFormCategoryComponent } from './standard-survey-form-category.component';

describe('StandardEvaluationFormCategoryComponent', () => {
	let component: StandardSurveyFormCategoryComponent;
	let fixture: ComponentFixture<StandardSurveyFormCategoryComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardSurveyFormCategoryComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StandardSurveyFormCategoryComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
