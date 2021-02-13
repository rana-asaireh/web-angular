import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { TranslateTestingModule } from 'ngx-translate-testing';
import { UsersService } from '../services/users.service';
import { MockUsersService } from '../services/mock-users-service';

import { UsersListComponent } from './users-list.component';
import { SharedModule } from '@shared/shared.module';
import { RouterTestingModule } from '@angular/router/testing';

describe('UsersListComponent', () => {
	let component: UsersListComponent;
	let fixture: ComponentFixture<UsersListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UsersListComponent],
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
				TranslateTestingModule.withTranslations('en', require('src/assets/i18n/en.json')),
			],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UsersListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should have user list header', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const header: HTMLSelectElement = fixture.debugElement.query(By.css('.user-list-container-header'))
			.nativeElement;
		expect(header).toBeTruthy();
	}));

	it('should have user list', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const users: HTMLSelectElement = fixture.debugElement.query(By.css('.user-card')).nativeElement;
		expect(users).toBeTruthy();
	}));

	it('should have pagination', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const pagination: HTMLSelectElement = fixture.debugElement.query(By.css('hyr-pagination')).nativeElement;
		expect(pagination).toBeTruthy();
	}));
});
