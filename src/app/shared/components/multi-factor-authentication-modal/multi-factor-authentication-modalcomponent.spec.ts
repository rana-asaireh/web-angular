import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiFactorAuthenticationModalComponent } from './multi-factor-authentication-modal.component';

describe('MultiFactorAuthenticationModalComponent', () => {
	let component: MultiFactorAuthenticationModalComponent;
	let fixture: ComponentFixture<MultiFactorAuthenticationModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiFactorAuthenticationModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiFactorAuthenticationModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
