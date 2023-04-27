import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiFactorAuthenticationEmailModalComponent } from './multi-factor-authentication-email-modal.component';

describe('MultiFactorAuthenticationEmailModalComponent', () => {
	let component: MultiFactorAuthenticationEmailModalComponent;
	let fixture: ComponentFixture<MultiFactorAuthenticationEmailModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiFactorAuthenticationEmailModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiFactorAuthenticationEmailModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
