import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateTestingModule } from 'ngx-translate-testing';
import { SharedModule } from '@shared/shared.module';

import { UserModalComponent } from './user-modal.component';

describe('UserModalComponent', () => {
	let component: UserModalComponent;
	let fixture: ComponentFixture<UserModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UserModalComponent],

			imports: [
				HttpClientModule,
				SharedModule,
				RouterTestingModule,
				BrowserAnimationsModule,
				TranslateTestingModule.withTranslations('en', require('src/assets/i18n/en.json')),
			],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UserModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should have user create header', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const header: HTMLSelectElement = fixture.debugElement.query(By.css('.user-create-container-header'))
			.nativeElement;
		expect(header).toBeTruthy();
	}));

	it('should have first name field', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const field: HTMLSelectElement = fixture.debugElement.query(By.css('input[name="first_name"]')).nativeElement;
		expect(field).toBeTruthy();
	}));

	it('should have last name field', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const field: HTMLSelectElement = fixture.debugElement.query(By.css('input[name="last_name"]')).nativeElement;
		expect(field).toBeTruthy();
	}));

	it('should have email id field', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const field: HTMLSelectElement = fixture.debugElement.query(By.css('input[name="email"]')).nativeElement;
		expect(field).toBeTruthy();
	}));

	it('should have role_id field', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const field: HTMLSelectElement = fixture.debugElement.query(By.css('ng-select[ng-reflect-name="role_id"]'))
			.nativeElement;
		expect(field).toBeTruthy();
	}));

	it('should have phone field', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const field: HTMLSelectElement = fixture.debugElement.query(By.css('[name="phone_number"]')).nativeElement;
		expect(field).toBeTruthy();
	}));
});
