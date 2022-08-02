import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardSurveyFormHeadComponent } from './standard-survey-form-head.component';

describe('StandardSurveyFormHeadComponent', () => {
	let component: StandardSurveyFormHeadComponent;
	let fixture: ComponentFixture<StandardSurveyFormHeadComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardSurveyFormHeadComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StandardSurveyFormHeadComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
