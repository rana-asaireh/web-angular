import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LanguagesTabsComponent } from './languages-tabs.component';

describe('LanguagesTabsComponent', () => {
	let component: LanguagesTabsComponent;
	let fixture: ComponentFixture<LanguagesTabsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [LanguagesTabsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(LanguagesTabsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
