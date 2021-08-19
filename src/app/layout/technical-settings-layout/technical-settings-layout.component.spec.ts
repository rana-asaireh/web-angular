import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechnicalSettingsLayoutComponent } from './technical-settings-layout.component';

describe('TechnicalSettingsLayoutComponent', () => {
	let component: TechnicalSettingsLayoutComponent;
	let fixture: ComponentFixture<TechnicalSettingsLayoutComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TechnicalSettingsLayoutComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TechnicalSettingsLayoutComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
