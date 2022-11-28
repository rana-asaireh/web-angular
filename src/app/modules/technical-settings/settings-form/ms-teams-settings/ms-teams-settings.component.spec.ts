import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MsTeamsSettingsComponent } from './ms-teams-settings.component';

describe('MsTeamsSettingsComponent', () => {
	let component: MsTeamsSettingsComponent;
	let fixture: ComponentFixture<MsTeamsSettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MsTeamsSettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MsTeamsSettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
