import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MicrosoftSettingsComponent } from './microsoft-settings.component';

describe('MicrosoftSettingsComponent', () => {
	let component: MicrosoftSettingsComponent;
	let fixture: ComponentFixture<MicrosoftSettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MicrosoftSettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MicrosoftSettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
