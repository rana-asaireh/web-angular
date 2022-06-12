import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeSecuritySettingsComponent } from './change-security-settings.component';

describe('ChangeSecuritySettingsComponent', () => {
	let component: ChangeSecuritySettingsComponent;
	let fixture: ComponentFixture<ChangeSecuritySettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChangeSecuritySettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChangeSecuritySettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
