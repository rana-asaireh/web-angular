import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicPagesSettingsComponent } from './dynamic-pages-settings.component';

describe('DynamicPagesSettingsComponent', () => {
	let component: DynamicPagesSettingsComponent;
	let fixture: ComponentFixture<DynamicPagesSettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DynamicPagesSettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DynamicPagesSettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
