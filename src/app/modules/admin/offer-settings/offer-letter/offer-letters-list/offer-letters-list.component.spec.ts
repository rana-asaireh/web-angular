import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateTestingModule } from 'ngx-translate-testing';
import { SharedModule } from 'src/app/shared/shared.module';

import { OfferLettersListComponent } from './offer-letters-list.component';

describe('EvaluationFormsListComponent', () => {
	let component: OfferLettersListComponent;
	let fixture: ComponentFixture<OfferLettersListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [
				HttpClientModule,
				SharedModule,
				RouterTestingModule,
				TranslateTestingModule.withTranslations('en', require('src/assets/i18n/en.json')),
			],
			declarations: [OfferLettersListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferLettersListComponent);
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
