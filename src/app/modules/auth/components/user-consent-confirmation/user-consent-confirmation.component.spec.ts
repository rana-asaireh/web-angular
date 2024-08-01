import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserConsentConfirmationComponent } from './user-consent-confirmation.component';

describe('UserConsentConfirmationComponent', () => {
	let component: UserConsentConfirmationComponent;
	let fixture: ComponentFixture<UserConsentConfirmationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UserConsentConfirmationComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UserConsentConfirmationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
