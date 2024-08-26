import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechnicalSupportSettingsComponent } from './technical-support-settings.component';

describe('TechnicalSupportSettingsComponent', () => {
	let component: TechnicalSupportSettingsComponent;
	let fixture: ComponentFixture<TechnicalSupportSettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TechnicalSupportSettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TechnicalSupportSettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
