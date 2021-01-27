import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateTestingModule } from 'ngx-translate-testing';
import { SharedModule } from 'src/app/shared/shared.module';
import { EvaluationFormsService } from '../service/evaluation-forms.service';
import { MockEvaluationFormsService } from '../service/mock-evaluation-forms';

import { EvaluationFormsListComponent } from './evaluation-forms-list.component';

describe('EvaluationFormsListComponent', () => {
	let component: EvaluationFormsListComponent;
	let fixture: ComponentFixture<EvaluationFormsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			providers: [
				{
					provide: EvaluationFormsService,
					useClass: MockEvaluationFormsService,
				},
			],
			imports: [
				HttpClientModule,
				SharedModule,
				RouterTestingModule,
				TranslateTestingModule.withTranslations('en', require('src/assets/i18n/en.json')),
			],
			declarations: [EvaluationFormsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationFormsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should have header', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const header: HTMLSelectElement = fixture.debugElement.query(By.css('.page-head')).nativeElement;
		expect(header).toBeTruthy();
	}));

	it('should have pagination', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const pagination: HTMLSelectElement = fixture.debugElement.query(By.css('hyr-pagination')).nativeElement;
		expect(pagination).toBeTruthy();
	}));

	it('should have list', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const forms: HTMLSelectElement = fixture.debugElement.query(By.css('hyr-list-card')).nativeElement;
		expect(forms).toBeTruthy();
	}));
});
