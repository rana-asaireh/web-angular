import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateTestingModule } from 'ngx-translate-testing';
import { SharedModule } from '@shared/shared.module';
import { MockUsersService } from '../services/mock-users-service';
import { UsersService } from '../services/users.service';

import { UserDetailComponent } from './user-detail.component';

describe('UserDetailComponent', () => {
	let component: UserDetailComponent;
	let fixture: ComponentFixture<UserDetailComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UserDetailComponent],
			providers: [
				{
					provide: UsersService,
					useClass: MockUsersService,
				},
			],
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
		fixture = TestBed.createComponent(UserDetailComponent);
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
