import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardSurveyFormComponent } from './standard-survey-form.component';
import { HttpClientModule } from '@angular/common/http';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

describe('StandardSurveyFormComponent', () => {
	let component: StandardSurveyFormComponent;
	let fixture: ComponentFixture<StandardSurveyFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardSurveyFormComponent],
			imports: [TranslateModule.forRoot(), HttpClientModule],
			providers: [NgbActiveModal],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StandardSurveyFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
