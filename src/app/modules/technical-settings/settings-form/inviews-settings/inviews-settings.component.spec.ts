import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsSettingsComponent } from './inviews-settings.component';

describe('InviewsSettingsComponent', () => {
	let component: InviewsSettingsComponent;
	let fixture: ComponentFixture<InviewsSettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsSettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsSettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
